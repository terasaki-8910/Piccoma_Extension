// 故意に a11y 違反(img の alt 欠落)を含むフィクスチャ。jsx-a11y の検出を検証する。
export const Thumb = () => <img src="//example.invalid/cover_x1" />;
