# Extension Icons

This folder should contain PNG icons in the following sizes:
- `icon16.png` (16x16)
- `icon48.png` (48x48)
- `icon128.png` (128x128)

## Generate Icons from SVG

You can generate PNG icons from the included `icon.svg` file using one of these methods:

### Option 1: Online Converter
1. Go to https://cloudconvert.com/svg-to-png
2. Upload `icon.svg`
3. Generate at sizes: 16x16, 48x48, 128x128
4. Download and rename accordingly

### Option 2: Using ImageMagick (if installed)
```bash
convert -background none -resize 16x16 icon.svg icon16.png
convert -background none -resize 48x48 icon.svg icon48.png
convert -background none -resize 128x128 icon.svg icon128.png
```

### Option 3: Using Inkscape (if installed)
```bash
inkscape icon.svg --export-filename=icon16.png -w 16 -h 16
inkscape icon.svg --export-filename=icon48.png -w 48 -h 48
inkscape icon.svg --export-filename=icon128.png -w 128 -h 128
```

### Option 4: Quick Placeholder
For quick testing, you can create simple solid-color placeholder icons using any image editor.

## Icon Design
The icon features:
- Dark gradient background (matching the extension theme)
- Gold accent color (#FFD700) representing the "clarified" state
- Speech bubble with subtitle lines
- Small lightbulb indicating AI clarification
