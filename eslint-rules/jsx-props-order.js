// worlder/jsx-props-order (handbook CMP-11): JSX props in three groups, in this order:
//   1. value props        title={title}  data={orders}  isBlocked
//   2. component props    ListEmptyComponent={Empty}   (PascalCase names)
//   3. function props     keyExtractor={getKey}  renderItem={renderRow}  onPress={save}
// Order inside a group is free. A spread ({...rest}) is a boundary: props are only compared
// with props on the same side of it, because moving across a spread changes which value wins.

const FUNCTION_NAME = /^(on|handle|set|render|get)[A-Z]|^render$|Extractor$/;
const COMPONENT_NAME = /^[A-Z]/;
const GROUPS = ['value', 'component', 'function'];

function propName(attribute) {
  const { name } = attribute;
  return name.type === 'JSXNamespacedName' ? `${name.namespace.name}:${name.name.name}` : name.name;
}

function groupOf(attribute) {
  const expression = attribute.value?.type === 'JSXExpressionContainer' ? attribute.value.expression : null;
  if (expression?.type === 'ArrowFunctionExpression' || expression?.type === 'FunctionExpression') {
    return 'function';
  }
  const name = propName(attribute);
  if (FUNCTION_NAME.test(name)) return 'function';
  if (COMPONENT_NAME.test(name)) return 'component';
  return 'value';
}

module.exports = {
  meta: {
    type: 'layout',
    fixable: 'code',
    schema: [],
    docs: { description: 'JSX props: value props, then component props, then function props (CMP-11).' },
    messages: {
      order: '`{{name}}` is a {{group}} prop: it goes before {{after}} props (CMP-11: value → component → function).',
    },
  },

  create(context) {
    const sourceCode = context.sourceCode;

    function checkSegment(attributes) {
      if (attributes.length < 2) return;
      const ranks = attributes.map((attribute) => GROUPS.indexOf(groupOf(attribute)));

      let highest = -1;
      let offender = -1;
      let highestBefore = -1;
      for (let i = 0; i < attributes.length; i++) {
        if (ranks[i] < highest && offender === -1) {
          offender = i;
          highestBefore = highest;
        }
        highest = Math.max(highest, ranks[i]);
      }
      if (offender === -1) return;

      const sorted = attributes
        .map((attribute, index) => ({ attribute, rank: ranks[index], index }))
        .sort((a, b) => a.rank - b.rank || a.index - b.index)
        .map((entry) => entry.attribute);
      const start = attributes[0].range[0];
      const end = attributes[attributes.length - 1].range[1];
      const hasComments = sourceCode
        .getAllComments()
        .some((comment) => comment.range[0] > start && comment.range[1] < end);

      context.report({
        node: attributes[offender],
        messageId: 'order',
        data: {
          name: propName(attributes[offender]),
          group: GROUPS[ranks[offender]],
          after: GROUPS[highestBefore],
        },
        // Each prop moves into the slot of the prop it replaces, so line breaks stay as they were.
        fix: hasComments
          ? null
          : (fixer) => attributes.map((slot, i) => fixer.replaceText(slot, sourceCode.getText(sorted[i]))),
      });
    }

    return {
      JSXOpeningElement(node) {
        let segment = [];
        for (const attribute of node.attributes) {
          if (attribute.type === 'JSXSpreadAttribute') {
            checkSegment(segment);
            segment = [];
          } else {
            segment.push(attribute);
          }
        }
        checkSegment(segment);
      },
    };
  },
};
