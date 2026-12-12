const LuckyDrawEntry = require("../models/LuckyDrawEntry.js");
const LuckyDrawSettings = require("../models/LuckyDrawSettings.js");

// Pakistani / International WhatsApp numbers ko standard format mein lane ke liye
// Maslan: +92 305 4800448, 923054800448, 0305-4800448 -> sab "03054800448" ban jayenge
const normalizeWhatsapp = (phone = "") => {
    const digits = phone.toString().replace(/\D/g, "");
    if (digits.startsWith("92") && digits.length === 12) {
        return "0" + digits.slice(2);
    }
    if (digits.startsWith("3") && digits.length === 10) {
        return "0" + digits;
    }
    return digits;
};

const isValidEmail = (email = "") => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// ==========================================
// 1. GET LUCKY DRAW SETTINGS (Public + Admin)
// ==========================================
exports.getLuckyDrawSettings = async (req, res) => {
    try {
        let settings = await LuckyDrawSettings.findOne();
        if (!settings) {
            settings = await LuckyDrawSettings.create({});
        }
        res.status(200).json(settings);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch lucky draw settings",
            error: error.message,
        });
    }
};

// ==========================================
// 2. UPDATE LUCKY DRAW SETTINGS (Admin)
// ==========================================
exports.updateLuckyDrawSettings = async (req, res) => {
    try {
        const { showLuckyDrawPopup, popupTitle, popupMessage, buttonText } =
            req.body;

        let settings = await LuckyDrawSettings.findOne();
        if (!settings) {
            settings = new LuckyDrawSettings({});
        }

        if (typeof showLuckyDrawPopup === "boolean") {
            settings.showLuckyDrawPopup = showLuckyDrawPopup;
        }
        if (popupTitle !== undefined && popupTitle.trim() !== "") {
            settings.popupTitle = popupTitle.trim();
        }
        if (popupMessage !== undefined && popupMessage.trim() !== "") {
            settings.popupMessage = popupMessage.trim();
        }
        if (buttonText !== undefined && buttonText.trim() !== "") {
            settings.buttonText = buttonText.trim();
        }

        const updatedSettings = await settings.save();
        res.status(200).json({
            message: "Lucky draw settings updated successfully",
            settings: updatedSettings,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update lucky draw settings",
            error: error.message,
        });
    }
};

// ==========================================
// 3. SUBMIT LUCKY DRAW FORM (Public)
// ==========================================
exports.submitLuckyDrawEntry = async (req, res) => {
    try {
        const { name, address,productName, whatsapp, email } = req.body;

        // 1. Check all fields are filled
        if (
            !name?.trim() ||
            !address?.trim() ||
            !productName?.trim() ||
            !whatsapp?.trim() ||
            !email?.trim()
        ) {
            return res.status(400).json({
                message: "All fields (Name, Address,Product Name, WhatsApp Number, Email) are required.",
            });
        }

        const cleanEmail = email.trim().toLowerCase();
        const normalizedPhone = normalizeWhatsapp(whatsapp);

        if (!isValidEmail(cleanEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address.",
            });
        }

        if (normalizedPhone.length < 10) {
            return res.status(400).json({
                message: "Please enter a valid WhatsApp number.",
            });
        }

        // 2. Duplicate check (Same WhatsApp OR Same Email)
        const existingEntry = await LuckyDrawEntry.findOne({
            $or: [
                { normalizedWhatsapp: normalizedPhone },
                { email: cleanEmail },
            ],
        });

        if (existingEntry) {
            return res.status(409).json({
                alreadyEntered: true,
                message:
                    "Aap pehle hi is Lucky Draw mein shamil ho chuke hain! Ek user sirf ek baar form fill kar sakta hai.",
            });
        }

        // 3. Save entry
        const newEntry = await LuckyDrawEntry.create({
            name: name.trim(),
            address: address.trim(),
            productName: productName.trim(),
            whatsapp: whatsapp.trim(),
            normalizedWhatsapp: normalizedPhone,
            email: cleanEmail,
        });

        res.status(201).json({
            message: "Shukriya! Aapka naam Lucky Draw mein shamil kar liya gaya hai.",
            entry: newEntry,
        });
    } catch (error) {
        // Handle MongoDB duplicate key race condition
        if (error.code === 11000) {
            return res.status(409).json({
                alreadyEntered: true,
                message:
                    "Aap pehle hi is Lucky Draw mein shamil ho chuke hain!",
            });
        }

        res.status(500).json({
            message: "Form submit karne mein masla aaya, dobara koshish karein.",
            error: error.message,
        });
    }
};

// ==========================================
// 4. GET ALL ENTRIES (Admin)
// ==========================================
exports.getAllLuckyDrawEntries = async (req, res) => {
    try {
        const entries = await LuckyDrawEntry.find().sort({ createdAt: -1 });
        res.status(200).json({
            total: entries.length,
            entries,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch lucky draw entries",
            error: error.message,
        });
    }
};

// ==========================================
// 5. DELETE SINGLE ENTRY (Admin)
// ==========================================
exports.deleteLuckyDrawEntry = async (req, res) => {
    try {
        const entry = await LuckyDrawEntry.findByIdAndDelete(req.params.id);
        if (!entry) {
            return res.status(404).json({ message: "Entry not found" });
        }
        res.status(200).json({ message: "Entry deleted successfully" });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete entry",
            error: error.message,
        });
    }
};

// ==========================================
// 6. CLEAR ALL ENTRIES (Admin - For New Draw)
// ==========================================
exports.clearAllLuckyDrawEntries = async (req, res) => {
    try {
        await LuckyDrawEntry.deleteMany({});
        res.status(200).json({ message: "All lucky draw entries cleared successfully" });
    } catch (error) {
        res.status(500).json({
            message: "Failed to clear entries",
            error: error.message,
        });
    }
};