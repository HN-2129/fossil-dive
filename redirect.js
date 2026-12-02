(() => {
  // 正式版が公開されたら、引用符の間に https:// から始まるURLを入力します。
  const officialUrl = "";
  if (!officialUrl) return;

  let destination;
  try {
    destination = new URL(officialUrl);
  } catch {
    return;
  }
  if (destination.protocol !== "https:") return;
  const page = url => url.origin + url.pathname.replace(/(?:\/index\.html|\/)$/, "");
  if (page(destination) !== page(new URL(location.href))) location.replace(destination.href);
})();
