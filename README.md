# Chiral Molecules

An interactive static website that explains chiral molecules and enantiomers with animated molecule diagrams.

The page shows examples of common chiral compounds and why each one is chiral. It focuses on the key idea that a molecule with a tetrahedral center attached to four different groups can have a non-superimposable mirror image.

## Live Site

GitHub Pages URL:

https://utkarshbhardwaj007.github.io/chiral-molecules/

## Examples Included

- Lactic acid
- Alanine
- 2-butanol
- Bromochlorofluoromethane

## Features

- Animated mirror-image comparison of enantiomers
- Overlay mode to show why mirror images cannot be superimposed
- Explanations for each chiral center
- Responsive layout for desktop and mobile
- No build step or external dependencies

## Run Locally

Open `index.html` directly in a browser:

```bash
open index.html
```

Or serve the folder with any static file server:

```bash
python3 -m http.server 8000
```

Then visit:

```text
http://localhost:8000
```

## Project Structure

```text
.
├── index.html
├── styles.css
├── app.js
├── .nojekyll
├── README.md
└── LICENSE
```

## Deploying With GitHub Pages

This site is ready to publish from the `main` branch using GitHub Pages:

1. Go to the repository settings on GitHub.
2. Open **Pages**.
3. Choose **Deploy from a branch**.
4. Select branch `main` and folder `/root`.
5. Save the settings.

GitHub Pages will use `index.html` as the entry point.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
