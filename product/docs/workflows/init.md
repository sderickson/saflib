# product/init

Create a new product (and, for a repo's first product, its platform deploy)

## Usage

```bash
npm exec saf-workflow -- kickoff product/init --name=<name>
```

Run it from the package it changes, then `npm exec saf-workflow next` after each step until it's done.

## Inputs

- `--name` (required): Product name in kebab-case (e.g. notes)
- `--domain`: The product's domain (e.g. notes.example.com)
- `--productOnly`: Copy only the product tree (skip the platform deploy and repo scaffold). Used by CI smoke tests.
- `--identity`: own (default): the product has its own sign-in and account sites. Another product's name: a satellite that uses that product's sign-in, under its domain.

## Steps

1. transform-file
2. npm exec prettier -- package.json --write
3. copy
4. command
5. command
6. copy
7. transform-file
8. copy
9. transform-file
10. transform-file
11. transform-file
12. command
13. command
14. cd
15. npm install
16. command
17. command
18. cd
19. npm exec saf-imports tsconfig generate -- --write
20. command
21. cd
22. npm run generate
23. cd
24. npm install
25. node --experimental-strip-types --disable-warning=Experiment…
26. command
27. cd
28. command
29. cd
30. npm exec saf-docker -- generate
