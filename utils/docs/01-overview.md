# Overview

This is a package to place shared logic which doesn't depend on anything else, like string utilities. Think things like [lodash](https://lodash.com/) functions.

It also holds:

- `ReturnsError` / `throwError` — typed async error returns (`@saflib/utils/returns-error`); run `saf-docs generate` in utils for ref pages
- Code shared between `@saflib/vue` and `@saflib/playwright` for working with translation strings
- Log redaction (`@saflib/utils/redact`): secret and PII field names, and secrets, emails, phone numbers, cards and high-entropy strings in text. A URL or file path is judged segment by segment, so generated ids in paths stay.

Every export is described in the [reference](./ref/index.md).
