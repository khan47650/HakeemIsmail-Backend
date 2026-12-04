const mongoose = require("mongoose");

const luckyDrawSettingsSchema = new mongoose.Schema(
    {
        showLuckyDrawPopup: {
            type: Boolean,
            default: false,
        },
        popupTitle: {
            type: String,
            default: "🎉 Lucky Draw Announcement!",
            trim: true,
        },
        popupMessage: {
            type: String,
            default:
                "Hum apne followers ko apne lucky draw mein shamil kar rahe hain aur unko special gifts denge! Agar aap bhi shamil hona chahte hain to button par click karke form fill karein.",
            trim: true,
        },
        buttonText: {
            type: String,
            default: "Enter Lucky Draw",
            trim: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("LuckyDrawSettings", luckyDrawSettingsSchema);