import type { ESLint } from 'eslint'

import { version } from '../package.json'

import noImplicitArrowLinebreak from './rules/no-implicit-arrow-linebreak'
import preferConstantFunction from './rules/prefer-constant-function'
import preferNoop from './rules/prefer-noop'
import preferSleep from './rules/prefer-sleep'
import preferWhileTrue from './rules/prefer-while-true'
import reactOneHookPerStatement from './rules/react-one-hook-per-statement'

const plugin = {
  meta: {
    name: 'eslint-plugin-ocavue',
    version,
  },
  rules: {
    'no-implicit-arrow-linebreak': noImplicitArrowLinebreak,
    'prefer-constant-function': preferConstantFunction,
    'prefer-noop': preferNoop,
    'prefer-sleep': preferSleep,
    'prefer-while-true': preferWhileTrue,
    'react-one-hook-per-statement': reactOneHookPerStatement,
  },
} satisfies ESLint.Plugin

export default plugin
