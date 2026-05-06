const fs = require("fs");
const path = require("path");

const ROOT_PATH = path.resolve(__dirname, "..");
const VSCODE_PATH = path.join(ROOT_PATH, ".vscode");
const SETTINGS_PATH = path.join(VSCODE_PATH, "settings.json");
const SERVICES_PATH = path.join(ROOT_PATH, "src", "services");
const PACKAGES_PATH = path.join(ROOT_PATH, "src", "packages");
const FOLDER_ASSOCIATIONS_KEY = "charmed-icons.associations.folders";

const BASE_FOLDER_ASSOCIATIONS = {
	packages: "folder_package",
	services: "folder_context",
	shared: "folder_lib",
	startup: "folder_provider",
	tools: "folder_commands",
};

const SCOPED_FOLDER_ASSOCIATIONS = [
	{
		parentName: "packages",
		parentPath: PACKAGES_PATH,
		suffix: "package",
		iconName: "folder_package",
	},
	{
		parentName: "services",
		parentPath: SERVICES_PATH,
		suffix: "service",
		iconName: "folder_context",
	},
];

function exists(filePath) {
	return fs.existsSync(filePath);
}

function readJson(filePath) {
	return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function listFoldersEndingWith(parentPath, suffix) {
	if (!exists(parentPath)) {
		return [];
	}

	return fs
		.readdirSync(parentPath, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name)
		.filter((name) => name.toLowerCase().endsWith(suffix))
		.sort((left, right) => left.localeCompare(right));
}

function isGeneratedScopedAssociation(key, value) {
	return SCOPED_FOLDER_ASSOCIATIONS.some((association) => {
		const escapedParent = association.parentName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		const escapedSuffix = association.suffix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		const pattern = new RegExp(`^${escapedParent}\\/[^/]+${escapedSuffix}$`, "i");

		return pattern.test(key) && value === association.iconName;
	});
}

function sortObject(value) {
	return Object.fromEntries(Object.entries(value).sort(([left], [right]) => left.localeCompare(right)));
}

function syncCharmedIconAssociations() {
	fs.mkdirSync(VSCODE_PATH, { recursive: true });

	const settings = exists(SETTINGS_PATH) ? readJson(SETTINGS_PATH) : {};
	const existingAssociations = settings[FOLDER_ASSOCIATIONS_KEY] || {};
	const associations = {};

	for (const [key, value] of Object.entries(existingAssociations)) {
		if (!isGeneratedScopedAssociation(key, value)) {
			associations[key] = value;
		}
	}

	Object.assign(associations, BASE_FOLDER_ASSOCIATIONS);

	for (const association of SCOPED_FOLDER_ASSOCIATIONS) {
		for (const folderName of listFoldersEndingWith(association.parentPath, association.suffix)) {
			associations[`${association.parentName}/${folderName}`] = association.iconName;
		}
	}

	settings[FOLDER_ASSOCIATIONS_KEY] = sortObject(associations);
	fs.writeFileSync(SETTINGS_PATH, `${JSON.stringify(settings, null, 2)}\n`);
}

if (require.main === module) {
	syncCharmedIconAssociations();
	console.log("Charmed icon folder associations generated.");
}

module.exports = {
	syncCharmedIconAssociations,
};
