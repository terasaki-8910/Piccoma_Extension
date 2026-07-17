// design-tokens-only: 生の色リテラル(hex / rgb() / hsl() など)をソース中で禁止する
// （CLAUDE.md 必須ルール / ACCEPTANCE B3）。色はデザイントークン定義ファイル経由でのみ表現する。
// トークン定義ファイル(既定 src/ui/tokens.ts / src/ui/tokens.css)だけは色リテラルを許可する。
const HEX = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/;
const COLOR_FUNC = /\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\s*\(/i;

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: { description: '生の色リテラルを禁止し、色はデザイントークン経由のみとする。' },
    schema: [
      {
        type: 'object',
        properties: { tokenFiles: { type: 'array', items: { type: 'string' } } },
        additionalProperties: false,
      },
    ],
    messages: {
      rawColor: '生の色リテラル "{{value}}" は禁止です。色はデザイントークン経由で参照してください。',
    },
  },
  create(context) {
    const opts = context.options[0] ?? {};
    const tokenFiles = opts.tokenFiles ?? ['src/ui/tokens.ts', 'src/ui/tokens.css'];
    const filename = (context.filename ?? context.getFilename() ?? '').replace(/\\/g, '/');
    if (tokenFiles.some((t) => filename.endsWith(t))) return {};

    /** @param {import('estree').Node} node @param {unknown} raw */
    function check(node, raw) {
      if (typeof raw !== 'string') return;
      const m = raw.match(HEX) ?? raw.match(COLOR_FUNC);
      if (m) context.report({ node, messageId: 'rawColor', data: { value: m[0] } });
    }

    return {
      Literal(node) {
        if (typeof node.value === 'string') check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.raw);
      },
    };
  },
};
