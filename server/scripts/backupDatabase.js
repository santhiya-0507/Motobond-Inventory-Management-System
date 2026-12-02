const mongoose = require("mongoose");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

dotenv.config({
    path: path.resolve(__dirname, "../.env")
});

const backupDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected.");

        const timestamp = new Date()
            .toISOString()
            .replace(/[:.]/g, "-");

        const backupFolder = path.join(
            __dirname,
            "../backups",
            `backup-${timestamp}`
        );

        fs.mkdirSync(backupFolder, {
            recursive: true
        });

        const collections =
            await mongoose.connection.db
                .listCollections()
                .toArray();

        for (const collectionInfo of collections) {
            const collectionName = collectionInfo.name;

            const documents = await mongoose.connection.db
                .collection(collectionName)
                .find({})
                .toArray();

            const filePath = path.join(
                backupFolder,
                `${collectionName}.json`
            );

            fs.writeFileSync(
                filePath,
                JSON.stringify(documents, null, 2)
            );

            console.log(
                `${collectionName}: ${documents.length} records backed up`
            );
        }

        console.log("\nBACKUP COMPLETED SUCCESSFULLY!");
        console.log("Backup location:", backupFolder);

    } catch (error) {
        console.error("Backup failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

backupDatabase();