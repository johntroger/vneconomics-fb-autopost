/** Tên mọi feed trong api/market_feed.php: danh sách $allowedFeeds cộng với bảng vneFeedTable(). */
export function marketFeedNames(php) {
  const listed = php.match(/\$allowedFeeds = \[([^\]]+)\]/)[1].matchAll(/'([a-z_]+)'/g);
  const table = php.match(/function vneFeedTable\(\): array \{([\s\S]*?)\n\}/)[1].matchAll(/^ {8}'([a-z_]+)' => \[\[/gm);
  return [...listed, ...table].map((m) => m[1]);
}
