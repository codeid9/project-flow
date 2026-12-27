import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },

    password: {
      type: String,
      required: function () {
        return !this.githubId;
      },
    },

    githubId: {
      type: String,
      unique: true,
      sparse: true,
    },

    authProvider: {
      type: String,
      enum: ["local", "github"],
      default: "local",
    },

    avatar: {
      type: String,
      enum: Array.from({ length: 10 }, (_, i) => `avatar${i + 1}.svg`),
      default: "avatar1.svg",
    },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);
export default User;
