import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { LanguageTag } from "../src/components/Language";

const languages = [
  { id: "en", label: "English", short: "EN" },
  { id: "th", label: "Thai", short: "TH" },
];

test("without a size, LanguageTag renders the small outlined tag as before", () => {
  assert.equal(
    renderToStaticMarkup(<LanguageTag language="th" languages={languages} />),
    '<span title="Thai" class="inline-flex h-6 items-center whitespace-nowrap rounded-md border border-current/45 px-2 text-xs font-semibold tracking-[0.04em]">TH</span>',
  );
});

test("with a size it is a named image: row, or large", () => {
  assert.equal(
    renderToStaticMarkup(<LanguageTag size="row" language="en" languages={languages} />),
    '<span role="img" aria-label="Interview language: English" title="English" class="lg-tag">EN</span>',
  );
  assert.match(renderToStaticMarkup(<LanguageTag size="large" language="th" languages={languages} />), /aria-label="Interview language: Thai" title="Thai" class="lg-tag lg-xl">TH</);
});

test("an unknown language draws nothing, sized or not", () => {
  assert.equal(renderToStaticMarkup(<LanguageTag language="xx" languages={languages} />), "");
  assert.equal(renderToStaticMarkup(<LanguageTag size="row" language="xx" languages={languages} />), "");
});
