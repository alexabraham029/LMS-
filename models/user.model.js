import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { PassThrough } from "stream";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, "Username is required"],
        trim: true,
        maxLength: [50, "Username cannot exceed 50 characters"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, "Please provide a valid email"]
    },
    Password: {
        type: String,
        required: [true, "Password is required"],
        minLength: [8, "Password must be at least 8 characters"],
        select: false
    },
    role: {
        type: String,
        enum: {
            values: ["student", "instructor", "admin"],
            message: "Please select a valid role"
        },
        default: "student"
    },
    avatar: {
        type: String,
        default: "default-avatar.png"
    },
    bio: {
        type: String,
        maxLength: [200, "Bio cannot exceed 200 characters"]
    },
    enrolledCourses: [
        {
            course: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Course"
            },
            enrolledAt: {
                type: Date,
                default: Date.now
            }
        }
    ],
    createdCourses: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course"
        }
    ],
    resetPasswordToken: String,
    resetPasswordExpire: Date
}, { timestamps: true ,
    toJSON: { virtuals: true},
    toObject: { virtuals: true }
});

// Hash password before saving
userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) { 
        return next();
    }
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.getResetPasswordToken = function () {
    // Generate token
    const resetToken = crypto.randomBytes(20).toString("hex");  
    // Hash token and set to resetPasswordToken field
    this.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    // Set expire
    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    return resetToken;
}
userSchema.virtual("totalEnrolledCourses").get(function () {
  return this.enrolledCourses?.length;
});

// Update lastActive timestamp
userSchema.methods.updateLastActive = function () {
  this.lastActive = Date.now();
  return this.save({ validateBeforeSave: false });
};

export default mongoose.model("User", userSchema);

