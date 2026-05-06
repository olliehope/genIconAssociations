# getIconAssociations

`getIconAssociations.js` generates folder name associations for the
[Charmed Icons](https://marketplace.visualstudio.com/items?itemName=littensy.charmed-icons)
VS Code extension.

It checks the project folder names and writes the matching Charmed Icons settings
to:

```text
../.vscode/settings.json
```

The script is designed to run from this `genIconAssociations` folder, with the
actual project root one directory above it.

## What It Adds

The script updates the VS Code setting:

```json
"charmed-icons.associations.folders"
```

It always adds these base folder associations:

```json
{
  "packages": "folder_package",
  "services": "folder_context",
  "shared": "folder_lib",
  "startup": "folder_provider",
  "tools": "folder_commands"
}
```

It also checks for generated package and service folders:

- `../src/packages/*package` gets `folder_package`
- `../src/services/*service` gets `folder_context`

For example, these folders:

```text
../src/packages/InventoryPackage
../src/services/ProfileService
```

would produce these associations:

```json
{
  "packages/InventoryPackage": "folder_package",
  "services/ProfileService": "folder_context"
}
```

## How It Handles Existing Settings

Before writing the file, the script reads any existing
`../.vscode/settings.json`.

It keeps manual Charmed Icons folder associations, removes old generated
package/service associations, then regenerates the current ones from the folder
names it finds.

This means stale generated associations are cleaned up when package or service
folders are renamed or removed.