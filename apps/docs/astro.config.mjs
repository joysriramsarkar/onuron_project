import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import nilang from "./src/nilang-language.mjs";

export default defineConfig({
  site: "https://docs.onuron.org",
  server: { port: 4326 },
  integrations: [
    starlight({
      title: "Onuron Docs",
      // The documentation is written in Bengali; tell browsers and screen
      // readers so instead of inheriting Starlight's English default.
      locales: {
        root: { label: "বাংলা", lang: "bn" },
      },
      customCss: ["./src/styles/global.css"],
      editLink: {
        baseUrl:
          "https://github.com/joysriramsarkar/onuron_project/edit/main/apps/docs/src/content/docs/",
      },
      lastUpdated: true,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      head: [
        { tag: "meta", attrs: { name: "theme-color", content: "#312e81" } },
        { tag: "meta", attrs: { property: "og:locale", content: "bn_BD" } },
      ],
      expressiveCode: {
        shiki: { langs: [nilang] },
      },
      social: {
        github: "https://github.com/joysriramsarkar",
      },
      sidebar: [
        {
          label: "Start Here",
          items: [
            { label: "Overview", slug: "index" },
            { label: "System Architecture", slug: "architecture" },
            { label: "Getting Started", slug: "start-here/getting-started" },
            { label: "Ecosystem", slug: "start-here/ecosystem" },
            { label: "Glossary", slug: "start-here/glossary" },
            { label: "FAQ", slug: "start-here/faq" },
            { label: "বাংলা সার্চ", link: "/search/" },
            { label: "Troubleshooting", slug: "start-here/troubleshooting" },
          ],
        },
        {
          label: "onuronOS",
          autogenerate: { directory: "os" },
        },
        {
          label: "nilLang",
          autogenerate: { directory: "nil" },
        },
        {
          label: "alap-framework",
          autogenerate: { directory: "alap" },
        },
        {
          label: "NilBazaar",
          autogenerate: { directory: "nilbazar" },
        },
        {
          label: "App Store & Registry",
          autogenerate: { directory: "store" },
        },
        {
          label: "Emulator",
          autogenerate: { directory: "emulator" },
        },
        {
          label: "Reference",
          autogenerate: { directory: "reference" },
        },
      ],
    }),
  ],
});
