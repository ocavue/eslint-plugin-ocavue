import type { Rule } from 'eslint'
import type { CallExpression } from 'estree'

const HOOK_NAME = /^use(?:[A-Z0-9]|$)/

const UNIT = ':statement, :function, PropertyDefinition, Program'

interface Options {
  allow?: string[]
}

function getCalleeName(node: CallExpression): string | undefined {
  const callee = node.callee
  if (callee.type === 'Identifier') {
    return callee.name
  }
  if (
    callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.property.type === 'Identifier'
  ) {
    return callee.property.name
  }
  return undefined
}

const rule: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'enforce at most one React Hook call in each statement',
      url: 'https://github.com/ocavue/eslint-plugin-ocavue#react-one-hook-per-statement',
    },
    messages: {
      extract: 'Call `{{name}}` in its own statement. This statement already calls `{{first}}`.',
    },
    schema: [
      {
        type: 'object',
        properties: { allow: { type: 'array', items: { type: 'string' } } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const options = (context.options[0] ?? {}) as Options
    const allow = new Set(options.allow)
    const units: Array<Array<{ node: CallExpression; name: string }>> = []

    return {
      [UNIT]() {
        units.push([])
      },
      [`:matches(${UNIT}):exit`]() {
        const calls = units.pop()
        if (!calls || calls.length < 2) {
          return
        }
        const [first, ...rest] = calls
        for (const call of rest) {
          context.report({
            node: call.node.callee,
            messageId: 'extract',
            data: { name: call.name, first: first.name },
          })
        }
      },
      CallExpression(node) {
        const name = getCalleeName(node)
        if (name && HOOK_NAME.test(name) && !allow.has(name)) {
          units.at(-1)?.push({ node, name })
        }
      },
    }
  },
}

export default rule
