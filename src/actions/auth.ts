"use server";

import { hash } from "bcryptjs";
import { db, users } from "@/db";
import { eq } from "drizzle-orm";
import { signIn, signOut } from "@/lib/auth";
import { z } from "zod";
import { redirect } from "next/navigation";

const signupSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(8, "Please confirm your password"),
  name: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type AuthActionState = {
  error?: string;
  success?: boolean;
};

export async function signup(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  try {
    const validatedFields = signupSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
      name: formData.get("name"),
    });

    if (!validatedFields.success) {
      return {
        error: validatedFields.error.errors[0]?.message || "Invalid input",
      };
    }

    const { email, password, name } = validatedFields.data;

    // Check if user already exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (existingUser) {
      return { error: "An account with this email already exists" };
    }

    // Hash password
    const hashedPassword = await hash(password, 12);

    // Create user
    await db.insert(users).values({
      email,
      password: hashedPassword,
      name: name || null,
    });

    // Sign in the user
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

  } catch (error) {
    console.error("Signup error:", error);
    return { error: "Something went wrong. Please try again." };
  }

  redirect("/feed");
}

export async function login(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  try {
    const validatedFields = loginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!validatedFields.success) {
      return {
        error: validatedFields.error.errors[0]?.message || "Invalid input",
      };
    }

    const { email, password } = validatedFields.data;

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      return { error: "Invalid email or password" };
    }

  } catch (error) {
    // NextAuth throws an error for invalid credentials
    console.error("Login error:", error);
    return { error: "Invalid email or password" };
  }

  redirect("/feed");
}

export async function logout() {
  await signOut({ redirect: false });
  redirect("/");
}
