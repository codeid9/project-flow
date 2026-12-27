import User from "../model/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const getFrontendUrl = () => process.env.FRONTEND_URL || "http://localhost:5173";

const getCallbackUrl = () => process.env.GITHUB_CALLBACK_URL;

const getCookieValue = (req, cookieName) => {
  const cookies = req.headers.cookie || "";

  const cookie = cookies
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${cookieName}=`));

  return cookie ? cookie.substring(cookieName.length + 1) : null;
};

// Existing registration
const userRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const isUserExist = await User.findOne({ email });

    if (isUserExist) {
      return res.status(400).json({
        message: "User Already Existed with this email!",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      authProvider: "local",
    });

    const userResponse = await User.findById(user._id).select("-password");
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({
      user: userResponse,
      token,
      message: "Account created successfully",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Existing login
const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user || !user.password) {
      return res.status(400).json({ message: "Invalid credentials!" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(400).json({ message: "Invalid credentials!" });
    }

    const userResponse = await User.findById(user._id).select("-password");
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.status(200).json({ user: userResponse, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Start GitHub OAuth
const githubLogin = (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const callbackUrl = getCallbackUrl();


  if (!clientId || !callbackUrl) {
    return res.status(500).send("GitHub OAuth is not configured.");
  }

  const state = crypto.randomBytes(32).toString("hex");
  const isProduction = process.env.NODE_ENV === "production";

  res.setHeader(
    "Set-Cookie",
    `pf_github_state=${state}; HttpOnly; SameSite=Lax; Path=/api/auth/github/callback; Max-Age=600${isProduction ? "; Secure" : ""}`,
  );

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    scope: "read:user user:email",
    state,
  });

  res.redirect(`https://github.com/login/oauth/authorize?${params}`);
};

// GitHub OAuth callback
const githubCallback = async (req, res) => {
  const frontendUrl = getFrontendUrl();

  try {
    const { code, state, error } = req.query;
    const savedState = getCookieValue(req, "pf_github_state");

    const isProduction = process.env.NODE_ENV === "production";

    res.setHeader(
      "Set-Cookie",
      `pf_github_state=; HttpOnly; SameSite=Lax; Path=/api/auth/github/callback; Max-Age=0${isProduction ? "; Secure" : ""}`,
    );

    if (error) {
      throw new Error("GitHub authorization was cancelled.");
    }

    if (!code || !state || !savedState || state !== savedState) {
      throw new Error("Invalid GitHub authentication request. Please try again.");
    }

    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: getCallbackUrl(),
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || tokenData.error || !tokenData.access_token) {
      throw new Error("Unable to authenticate with GitHub.");
    }

    const githubHeaders = {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };

    const [profileResponse, emailResponse] = await Promise.all([
      fetch("https://api.github.com/user", { headers: githubHeaders }),
      fetch("https://api.github.com/user/emails", { headers: githubHeaders }),
    ]);

    if (!profileResponse.ok || !emailResponse.ok) {
      throw new Error("Unable to fetch your GitHub account details.");
    }

    const profile = await profileResponse.json();
    const emails = await emailResponse.json();

    const primaryEmail = emails.find((item) => item.primary && item.verified);

    if (!primaryEmail) {
      throw new Error("Your GitHub account needs a verified primary email address.");
    }

    const githubId = String(profile.id);
    const email = primaryEmail.email.toLowerCase();

    let user = await User.findOne({ githubId });

    if (!user) {
      user = await User.findOne({ email });

      if (user) {
        if (user.githubId && user.githubId !== githubId) {
          throw new Error("This email is already linked to another GitHub account.");
        }

        user.githubId = githubId;
        user.authProvider = "github";
        await user.save();
      } else {
        user = await User.create({
          name: profile.name?.trim() || profile.login,
          email,
          githubId,
          authProvider: "github",
        });
      }
    }

    const userResponse = await User.findById(user._id).select("-password");

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    const userData = encodeURIComponent(JSON.stringify(userResponse));

    // JWT is sent in the URL fragment, not as a query parameter.
    return res.redirect(`${frontendUrl}/auth/callback#token=${encodeURIComponent(token)}&user=${userData}`);
  } catch (err) {
    return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(err.message || "GitHub login failed.")}`);
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const updateData = {};

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({ message: "Name is required" });
      }
      updateData.name = name.trim();
    }

    if (avatar !== undefined) {
      const allowedAvatars = Array.from({ length: 10 }, (_, i) => `avatar${i + 1}.svg`);

      if (!allowedAvatars.includes(avatar)) {
        return res.status(400).json({ message: "Invalid avatar selected" });
      }

      updateData.avatar = avatar;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const user = await User.findByIdAndUpdate(req.user.userId, updateData, { new: true, runValidators: true }).select(
      "-password",
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      user,
      message: "Profile updated successfully",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "All password fields are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New password and confirm password do not match",
      });
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.password) {
      return res.status(400).json({
        message: "Password login is not enabled for this GitHub account.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: "Current password is incorrect",
      });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export { userRegister, userLogin, githubLogin, githubCallback, updateProfile, changePassword };
