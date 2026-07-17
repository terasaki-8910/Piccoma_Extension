// no-emoji: ソース中の絵文字を禁止する（CLAUDE.md 必須ルール / ACCEPTANCE B2）。
// 文字列・テンプレート・コメント・識別子・JSX テキストを問わず、ソーステキスト全体を走査する。
//
// 検出対象は「絵文字として使われる」ブロックに限定し、テキスト記号(™ © ® など U+2122/00A9/00AE)や
// テキスト矢印は誤検出しない:
//   U+1F000–U+1FAFF … 補助記号・絵文字(😀 🎉 など)
//   U+2600–U+27BF  … その他の記号 + 装飾記号(✅ ✨ ❌ ☆ ★ など)
//   U+2B00–U+2BFF  … 矢印等の記号(⭐ など)
//   U+1F1E6–U+1F1FF … 地域表示(国旗)
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{1F1E6}-\u{1F1FF}]/gu;

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: { description: 'ソース中の絵文字を禁止する（UI/ソース共通）。' },
    schema: [],
    messages: { emoji: '絵文字は使用禁止です（U+{{code}}）。' },
  },
  create(context) {
    const sc = context.sourceCode ?? context.getSourceCode();
    return {
      Program() {
        const text = sc.text;
        for (const m of text.matchAll(EMOJI)) {
          const index = m.index ?? 0;
          const cp = m[0].codePointAt(0) ?? 0;
          context.report({
            loc: {
              start: sc.getLocFromIndex(index),
              end: sc.getLocFromIndex(index + m[0].length),
            },
            messageId: 'emoji',
            data: { code: cp.toString(16).toUpperCase() },
          });
        }
      },
    };
  },
};
