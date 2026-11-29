const fs = require("fs/promises");
const path = require("path");

const User = require("../models/User");

const uploadsRoot = path.resolve(
    __dirname,
    "../uploads"
);

function getStoredFile(resume) {
    return (
        resume?.path ||
        resume?.filePath ||
        resume?.filename ||
        resume?.fileName ||
        resume?.storedName ||
        ""
    );
}

function getCandidateId(req) {
    return (
        req.user?._id ||
        req.user?.id ||
        req.user?.userId
    );
}

function isInsideDirectory(root, target) {
    const relative = path.relative(
        root,
        target
    );

    return (
        relative !== "" &&
        relative !== ".." &&
        !relative.startsWith(
            `..${path.sep}`
        ) &&
        !path.isAbsolute(relative)
    );
}

async function getResumeFile(req, res, next) {
    try {
        const candidateId =
            getCandidateId(req);

        if (!candidateId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const candidate =
            await User.findById(candidateId)
                .select("resume")
                .lean();

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: "Candidate not found",
            });
        }

        const resume = candidate.resume;

        const storedFile =
            getStoredFile(resume);

        if (!storedFile) {
            return res.status(404).json({
                success: false,
                message: "No resume has been uploaded",
            });
        }

        const serverRoot = path.resolve(
            __dirname,
            ".."
        );

        const candidates = path.isAbsolute(
            storedFile
        )
            ? [storedFile]
            : [
                path.resolve(
                    serverRoot,
                    storedFile
                ),

                path.resolve(
                    uploadsRoot,
                    storedFile
                ),

                path.resolve(
                    uploadsRoot,
                    "resumes",
                    storedFile
                ),
            ];

        let resolvedFile = null;

        const realUploadsRoot =
            await fs.realpath(uploadsRoot)
                .catch(() => null);

        if (realUploadsRoot) {
            for (const candidatePath of candidates) {
                if (
                    !isInsideDirectory(
                        uploadsRoot,
                        candidatePath
                    )
                ) {
                    continue;
                }

                const realFile =
                    await fs.realpath(candidatePath)
                        .catch(() => null);

                if (
                    !realFile ||
                    !isInsideDirectory(
                        realUploadsRoot,
                        realFile
                    )
                ) {
                    continue;
                }

                const stat =
                    await fs.stat(realFile)
                        .catch(() => null);

                if (stat?.isFile()) {
                    resolvedFile = realFile;
                    break;
                }
            }
        }

        if (!resolvedFile) {
            return res.status(404).json({
                success: false,
                message: "Resume file is unavailable",
            });
        }

        // Check the PDF signature before serving.
        const handle =
            await fs.open(resolvedFile, "r");

        let signature;

        try {
            const buffer = Buffer.alloc(5);

            await handle.read(
                buffer,
                0,
                5,
                0
            );

            signature = buffer.toString("ascii");
        } finally {
            await handle.close();
        }

        if (signature !== "%PDF-") {
            return res.status(415).json({
                success: false,
                message: "The stored resume is not a supported PDF",
            });
        }

        const rawName =
            resume.originalName ||
            resume.originalFilename ||
            resume.originalname ||
            "CareerLens-Resume.pdf";

        const cleanName = path.basename(
            String(rawName).replace(/\\/g, "/")
        );

        const filename =
            cleanName
                .replace(/[^a-zA-Z0-9._-]/g, "_")
                .slice(0, 150) ||
            "CareerLens-Resume.pdf";

        const disposition =
            req.query.download === "true"
                ? "attachment"
                : "inline";

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition":
                `${disposition}; filename="${filename}"`,
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
            "Cross-Origin-Resource-Policy": "same-site",
        });

        return res.sendFile(
            resolvedFile,
            (error) => {
                if (error) {
                    next(error);
                }
            }
        );
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getResumeFile,
};