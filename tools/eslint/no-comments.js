const LINK = /https?:\/\/\S+/
const CSS_COMMENT = /\/\*[\s\S]*?\*\//g
const STYLE_BLOCK = /(<style[^>]*>)([\s\S]*?)<\/style>/g

function cssComments(text, offset = 0) {
  return Array.from(text.matchAll(CSS_COMMENT), match => ({
    value: match[0],
    range: [offset + match.index, offset + match.index + match[0].length],
  }))
}

function styleComments(text) {
  return Array.from(text.matchAll(STYLE_BLOCK)).flatMap(match =>
    cssComments(match[2], match.index + match[1].length))
}

function commentsIn({ filename, sourceCode }) {
  if (filename.endsWith('.css'))
    return cssComments(sourceCode.text)

  const comments = sourceCode.getAllComments?.() ?? []
  return filename.endsWith('.vue')
    ? [
        ...comments,
        ...(sourceCode.ast.templateBody?.comments ?? []),
        ...styleComments(sourceCode.text),
      ]
    : comments
}

export default {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      unlinked: 'Only comments that link to an external resource are allowed. Make the code explain itself, or link the source of the workaround.',
    },
  },
  create(context) {
    return {
      'Program:exit': () => {
        for (const comment of commentsIn(context)) {
          if (!LINK.test(comment.value)) {
            context.report({
              loc: {
                start: context.sourceCode.getLocFromIndex(comment.range[0]),
                end: context.sourceCode.getLocFromIndex(comment.range[1]),
              },
              messageId: 'unlinked',
            })
          }
        }
      },
    }
  },
}
