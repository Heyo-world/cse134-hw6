export default async function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/media");
  eleventyConfig.addPassthroughCopy("src/style.css");
  eleventyConfig.addPassthroughCopy("src/theme.js");
  eleventyConfig.addPassthroughCopy("src/github-release-card.js");

  return {
    pathPrefix: "/cse134-hw6/",
    dir: {
      input: "src",
      includes: "_includes",
      output: "_site"
    }
  };
}
