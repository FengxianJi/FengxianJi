(() => {
  const blogRoot = 'https://fengxianji.github.io/FXJ-BLOG/';
  const list = document.getElementById('blog-posts');
  if (!list) return;

  async function refreshPosts() {
    try {
      const response = await fetch(`${blogRoot}feed.xml`, {
        cache: 'no-cache',
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error('Blog feed unavailable');
      const feed = new DOMParser().parseFromString(await response.text(), 'application/xml');
      if (feed.querySelector('parsererror')) throw new Error('Invalid blog feed');

      const posts = Array.from(feed.querySelectorAll('entry')).map(entry => {
        const link = entry.querySelector('link[rel="alternate"]');
        const url = new URL(link?.getAttribute('href') || '', blogRoot);
        return {
          title: entry.querySelector('title')?.textContent.trim(),
          date: (entry.querySelector('published') || entry.querySelector('updated'))?.textContent,
          url,
        };
      }).filter(post => post.title && Number.isFinite(Date.parse(post.date)) &&
        post.url.origin === new URL(blogRoot).origin &&
        post.url.pathname.startsWith('/FXJ-BLOG/en/'))
        .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
        .slice(0, 20);

      if (!posts.length) return;
      const items = posts.map(post => {
        const item = document.createElement('li');
        const time = document.createElement('time');
        const day = post.date.slice(0, 10);
        time.dateTime = day;
        time.textContent = day.replaceAll('-', '.');
        const link = document.createElement('a');
        link.href = post.url.href;
        link.textContent = post.title;
        item.append(time, link);
        return item;
      });
      list.replaceChildren(...items);
    } catch {
      // Keep the embedded article links available if the feed cannot be loaded.
    }
  }

  refreshPosts();
})();
