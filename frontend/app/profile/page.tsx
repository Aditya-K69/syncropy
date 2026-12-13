"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { ApiResponse, AuthUser } from "@/types/auth";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  const [profile, setProfile] = useState<AuthUser | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    let active = true;

    async function fetchProfile() {
      try {
        setIsFetching(true);
        setError("");

        const response = await api.get<ApiResponse<AuthUser>>("/auth/profile");

        if (active) {
          setProfile(response.data.data);
        }
      } catch {
        if (active) {
          setError("Unable to retrieve your profile.");
        }
      } finally {
        if (active) {
          setIsFetching(false);
        }
      }
    }

    void fetchProfile();

    return () => {
      active = false;
    };
  }, [isLoading, user, router]);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      router.replace("/login");
    }
  }

  if (isLoading || !user || isFetching) {
    return (
      <main className="min-h-screen bg-background text-text flex items-center justify-center">
        <p className="text-sm text-text/60">Loading profile...</p>
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className="min-h-screen bg-background text-text flex flex-col items-center justify-center gap-4 px-6">
        <p className="text-sm text-primary">{error || "Profile not found."}</p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-primary px-5 py-2 text-white"
        >
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-text px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <header className="mb-12 flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">syncropy.</h1>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-text/20 px-4 py-2 text-sm transition hover:bg-text/5"
          >
            Logout
          </button>
        </header>

        <section className="mb-10">
          <p className="mb-2 text-sm text-text/50">Account</p>

          <h2 className="text-4xl font-semibold tracking-tight">
            Your profile
          </h2>

          <p className="mt-2 text-sm text-text/60">
            Manage and review your Syncropy account.
          </p>
        </section>

        <section className="rounded-2xl border border-text/10 p-6 sm:p-8">
          <div className="mb-8 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/15 text-2xl font-semibold text-primary">
              {profile.username.charAt(0).toUpperCase()}
            </div>

            <div>
              <h3 className="text-xl font-semibold">{profile.username}</h3>

              <p className="text-sm text-text/60">{profile.email}</p>
            </div>
          </div>

          <div className="space-y-5">
            <ProfileField label="User ID" value={String(profile.id)} />
            <ProfileField label="Username" value={profile.username} />
            <ProfileField label="Email" value={profile.email} />
            <ProfileField label="Role" value={profile.role} />
            <ProfileField
              label="Account created"
              value={new Date(profile.createdAt).toLocaleString()}
            />
            <ProfileField
              label="Last updated"
              value={new Date(profile.updatedAt).toLocaleString()}
            />
          </div>

          <div className="mt-8 border-t border-text/10 pt-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Authentication status</p>
                <p className="mt-1 text-xs text-text/50">
                  Your backend session is active.
                </p>
              </div>

              <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-600">
                Authenticated
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-text/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-text/50">{label}</span>
      <span className="break-all text-sm font-medium">{value}</span>
    </div>
  );
}
