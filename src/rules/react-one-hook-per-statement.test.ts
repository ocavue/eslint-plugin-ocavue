import { RuleTester } from 'eslint'
import tseslint from 'typescript-eslint'
import { test } from 'vitest'

import rule from './react-one-hook-per-statement'

const error = (name: string, first: string) => ({ messageId: 'extract', data: { name, first } })

test('react-one-hook-per-statement', () => {
  const tester = new RuleTester({
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  })

  tester.run('react-one-hook-per-statement', rule, {
    valid: [
      'const a = useA()',
      'const a = useA(); const b = useB(a)',
      'useEffect(() => { f() }, [a])',
      // A function is its own unit.
      'const useC = () => useA()',
      'useEffect(() => { useA() })',
      'const b = useMemo(() => useA(), [])',
      'function useC() { const a = useA(); return useB(a) }',
      // The head and the body of a control statement are different units.
      'if (useA()) { useB() }',
      'for (const a of useA()) { useB(a) }',
      // Not a call.
      'useA(useB)',
      // Not a Hook name.
      'const a = user(useful(), used())',
      'const a = <A a={useA()} />',
      { code: 'const a = useStore(useShallow(f))', options: [{ allow: ['useShallow'] }] },
    ],
    invalid: [
      { code: 'useA(useB())', errors: [error('useB', 'useA')] },
      {
        code: 'useA(1, 2, [3, useB(), 4, useC()])',
        errors: [error('useB', 'useA'), error('useC', 'useA')],
      },
      {
        code: 'useA({\n  a: useB(),\n  b: useC(),\n})',
        errors: [error('useB', 'useA'), error('useC', 'useA')],
      },
      { code: 'const a = useA() + useB()', errors: [error('useB', 'useA')] },
      { code: 'const a = useA(), b = useB()', errors: [error('useB', 'useA')] },
      { code: 'const [a, b] = [useA(), useB()]', errors: [error('useB', 'useA')] },
      { code: 'const a = use(useContext(C))', errors: [error('useContext', 'use')] },
      {
        code: 'const a = React.useMemo(() => 1, [api.useB()])',
        errors: [error('useB', 'useMemo')],
      },
      { code: 'const a = useA().map(useB())', errors: [error('useB', 'useA')] },
      { code: 'const useC = () => useA(useB())', errors: [error('useB', 'useA')] },
      { code: 'function useC() { return useA(useB()) }', errors: [error('useB', 'useA')] },
      { code: 'const a = <A a={useA()} b={useB()} />', errors: [error('useB', 'useA')] },
      { code: 'const a = useA<T>(useB() as T)', errors: [error('useB', 'useA')] },
      { code: 'class A { a = useA(useB()) }', errors: [error('useB', 'useA')] },
    ],
  })
})
