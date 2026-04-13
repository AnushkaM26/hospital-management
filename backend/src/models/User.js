import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },

    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    // ✅ FIXED ROLE FIELD
    role: {
  type: String,
  enum: {
    values: ["patient", "doctor", "admin"], // ✅ added patient
    message: "{VALUE} is not a valid role",
  },
  required: true,
  default: "patient", // ✅ default is patient
},

    doctor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      default: null,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);