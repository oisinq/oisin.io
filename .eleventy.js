import { DateTime } from "luxon";
import { execFileSync } from "node:child_process";
import Image from "@11ty/eleventy-img";
import pluginRss from "@11ty/eleventy-plugin-rss";
import pluginSyntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import markdownIt from "markdown-it";
import markdownItAnchor from "markdown-it-anchor";
import striptags from "striptags";
let markdownExcerptRenderer;

export default function (eleventyConfig) {
  // Add plugins
  eleventyConfig.addPlugin(pluginRss);
  eleventyConfig.addPlugin(pluginSyntaxHighlight);
  // Compile after rendering so Tailwind sees classes in generated HTML too.
  eleventyConfig.addWatchTarget("./tailwind.config.js");
  eleventyConfig.on("eleventy.after", ({ dir }) => {
    execFileSync("tailwindcss", [
      "-i", "css/index.css", "-o", `${dir.output}/dist/output.css`, "--minify",
    ], { stdio: "inherit" });
  });

  // Alias `layout: post` to `layout: layouts/post.njk`
  eleventyConfig.addLayoutAlias("post", "layouts/post.njk");

  eleventyConfig.addFilter("readableDate", (dateObj) => {
    return DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat(
      "dd LLL yyyy"
    );
  });

  // https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#valid-date-string
  eleventyConfig.addFilter("htmlDateString", (dateObj) => {
    return DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat("yyyy-LL-dd");
  });

  // Get the first `n` elements of a collection.
  eleventyConfig.addFilter("head", (array, n) => {
    if (!Array.isArray(array) || array.length === 0) {
      return [];
    }
    if (n < 0) {
      return array.slice(n);
    }

    return array.slice(0, n);
  });

  function filterTagList(tags) {
    return (tags || []).filter(
      (tag) => ["all", "nav", "post", "posts", "project"].indexOf(tag) === -1
    );
  }

  eleventyConfig.addFilter("filterTagList", filterTagList);

  // Create an array of all tags
  eleventyConfig.addCollection("tagList", function (collection) {
    let tagSet = new Set();
    collection.getAll().forEach((item) => {
      (item.data.tags || []).forEach((tag) => tagSet.add(tag));
    });

    return filterTagList([...tagSet]);
  });

  // Copy the `img` and `css` folders to the output
  eleventyConfig.addPassthroughCopy("css");
  eleventyConfig.addPassthroughCopy("fonts");
  eleventyConfig.addPassthroughCopy("img");
  eleventyConfig.addPassthroughCopy({ public: "/" });
  eleventyConfig.addPassthroughCopy("*.txt");

  // Customize Markdown library and settings:
  let markdownLibrary = markdownIt({
    html: true,
    breaks: true,
    linkify: true,
  }).use(markdownItAnchor, {
    permalink: markdownItAnchor.permalink.ariaHidden({
      placement: "after",
      class: "direct-link",
      symbol: "#",
      level: [1, 2, 3, 4],
    }),
    slugify: eleventyConfig.getFilter("slug"),
  });
  eleventyConfig.setLibrary("md", markdownLibrary);
  markdownExcerptRenderer = markdownLibrary;

  // @oisinq_ enables excerpts for posts (via 11ty docs)
  eleventyConfig.setFrontMatterParsingOptions({
    excerpt: true,
    // Optional, default is "---"
    excerpt_separator: "<!--more-->",
  });

  eleventyConfig.addShortcode("spotify", (id) => {
    return `<iframe
        src="https://open.spotify.com/embed/track/${id}"
        loading="lazy"
        title="Spotify track"
        width="300"
        height="380"
        frameborder="0"
        allowtransparency="true"
        allow="encrypted-media"></iframe>`;
  });

  eleventyConfig.addNunjucksAsyncShortcode("twitter", async (url) => {
    try {
      const endpoint = new URL("https://publish.twitter.com/oembed");
      endpoint.searchParams.set("url", url);
      const response = await fetch(endpoint, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { html } = await response.json();
      if (!html) throw new Error("Missing embed");
      return html;
    } catch (err) {
      console.warn(`Twitter embed failed for ${url}: ${err.message}`);
      return `<a href="${url}">${url}</a>`;
    }
  });

  eleventyConfig.addShortcode("excerpt", (article) => extractExcerpt(article));

  eleventyConfig.addNunjucksAsyncShortcode("image", imageShortcode);

  return {
    templateFormats: ["md", "njk", "html", "liquid"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}

function extractExcerpt(article) {
  const frontMatterExcerpt = article?.data?.page?.excerpt;
  if (frontMatterExcerpt) {
    const renderer =
      markdownExcerptRenderer ||
      markdownIt({
        html: true,
        breaks: true,
        linkify: true,
      });
    return renderer.render(frontMatterExcerpt.trim());
  }

  let content;
  try {
    content = article.templateContent;
  } catch (err) {
    return null;
  }

  return striptags(content)
    .trim()
    .split(" ")
    .splice(0, 50)
    .join(" ")
    .replace(/^\s+|\s+$|\s+(?=\s)/g, "")
    .trim()
    .concat("...");
}

async function imageShortcode({
  src,
  alt,
  sizes = "100vw",
  classes = "",
  lazy = true,
  fetchpriority = "auto",
  widths = [50, 150, 300, 600, 900, null],
}) {
  let metadata = await Image(src, {
    widths,
    formats: ["webp", "jpeg"],
    outputDir: "./_site/img/",
    sharpOptions: {
      animated: true,
    },
  });

  let imageAttributes = {
    alt,
    sizes,
    loading: lazy ? "lazy" : "eager",
    decoding: "async",
    class: classes,
    fetchpriority,
  };

  return Image.generateHTML(metadata, imageAttributes);
}
