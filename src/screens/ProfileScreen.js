// src/screens/ProfileScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

import { useAuth } from "../context/AuthContext";
import { auth } from "../config/firebase";
import { updatePassword, deleteUser } from "firebase/auth";

const ProfileScreen = () => {
  const { user, logout } = useAuth();

  // ---- Local profile info 
  const [username, setUsername] = useState("Gamer123");
  const [bio, setBio] = useState("I love discovering new games!");

  // Platforms
  const [preferredPlatforms, setPreferredPlatforms] = useState(["PC"]);

  // Avatar
  const [avatarUri, setAvatarUri] = useState(null);

  // Settings – change password
  const [newPassword, setNewPassword] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");
  const [settingsError, setSettingsError] = useState("");

  //  favorites list 
  const [favorites] = useState([
    "Vampire: The Masquerade – Bloodlines 2",
    "Hollow Knight: Silksong",
    "Hades II",
  ]);



  const getInitials = () => {
    if (!user || !user.email) return "U";
    return user.email.charAt(0).toUpperCase();
  };

  const pickImage = async () => {
    setSettingsMessage("");
    setSettingsError("");

    const { status } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "We need access to your photos to choose a profile picture."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setAvatarUri(asset.uri);
      
    }
  };

  // ---- Platform preferences ---------------------------------------------

  const togglePlatform = (platform) => {
    setPreferredPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    );
  };

  const isPlatformSelected = (platform) => {
    return preferredPlatforms.includes(platform);
  };

  // ---- Settings: change password / delete account -----------------------

  const handleChangePassword = async () => {
    setSettingsError("");
    setSettingsMessage("");

    if (!newPassword || newPassword.length < 6) {
      setSettingsError("Password must be at least 6 characters.");
      return;
    }

    try {
      if (!auth.currentUser) {
        throw new Error("No authenticated user.");
      }
      await updatePassword(auth.currentUser, newPassword);
      setNewPassword("");
      setSettingsMessage("Password updated successfully.");
    } catch (e) {
      console.log("CHANGE PASSWORD ERROR:", e);
      if (e && e.code === "auth/requires-recent-login") {
        setSettingsError(
          "Please log out and log back in, then try changing the password again."
        );
      } else {
        setSettingsError(e && e.message ? e.message : "Failed to update password.");
      }
    }
  };

  const confirmDeleteAccount = () => {
    Alert.alert(
      "Delete account",
      "This will permanently remove your account and data. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: handleDeleteAccount,
        },
      ]
    );
  };

  const handleDeleteAccount = async () => {
    try {
      if (!auth.currentUser) {
        throw new Error("No authenticated user.");
      }
      await deleteUser(auth.currentUser);
      
    } catch (e) {
      console.log("DELETE ACCOUNT ERROR:", e);
      if (e && e.code === "auth/requires-recent-login") {
        Alert.alert(
          "Recent login required",
          "Please log out, log back in, and then delete your account."
        );
      } else {
        Alert.alert("Error", e && e.message ? e.message : "Failed to delete account.");
      }
    }
  };

  // ---- Stats -------------------------------------------------------------

  const totalFavorites = favorites.length;
  const platformsText =
    preferredPlatforms.length > 0
      ? preferredPlatforms.join(" • ")
      : "No platforms selected";

  // ---- UI ----------------------------------------------------------------

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <Text style={styles.title}>Your Profile</Text>

      {/* Avatar + email */}
      <View style={styles.center}>
        <TouchableOpacity onPress={pickImage}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials()}</Text>
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.changePhotoText}>Tap to change photo</Text>

        <Text style={styles.email}>{user && user.email}</Text>
      </View>

      {/* Editable profile info */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Profile info</Text>

        <Text style={styles.label}>Username</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
        />

        <Text style={[styles.label, { marginTop: 16 }]}>Bio</Text>
        <TextInput
          style={[styles.input, { height: 80 }]}
          value={bio}
          onChangeText={setBio}
          multiline
        />
      </View>

      {/* Favorites preview */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Favorites</Text>
        {favorites.length === 0 ? (
          <Text style={styles.muted}>
            You have no favorites yet. Add some from the Home screen.
          </Text>
        ) : (
          <>
            {favorites.slice(0, 3).map((title, idx) => (
              <Text key={idx} style={styles.favoriteItem}>
                • {title}
              </Text>
            ))}
            {favorites.length > 3 && (
              <Text style={styles.muted}>
                + {favorites.length - 3} more (see Favorites tab)
              </Text>
            )}
          </>
        )}
      </View>

      {/* Platform preferences */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Preferred platforms</Text>
        <View style={styles.chipRow}>
          {["PC", "PlayStation", "Xbox", "Nintendo Switch"].map((p) => {
            const selected = isPlatformSelected(p);
            return (
              <TouchableOpacity
                key={p}
                style={[
                  styles.chip,
                  selected && styles.chipSelected,
                ]}
                onPress={() => togglePlatform(p)}
              >
                <Text
                  style={[
                    styles.chipText,
                    selected && styles.chipTextSelected,
                  ]}
                >
                  {p}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.muted}>Selected: {platformsText}</Text>
      </View>

      {/* Stats / achievements */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Stats</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{totalFavorites}</Text>
            <Text style={styles.statLabel}>Favorites</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>
              {preferredPlatforms.length}
            </Text>
            <Text style={styles.statLabel}>Platforms</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>1</Text>
            <Text style={styles.statLabel}>Account</Text>
          </View>
        </View>
      </View>

      {/* Settings: change password + delete account */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Account settings</Text>

        <Text style={styles.label}>Change password</Text>
        <TextInput
          style={styles.input}
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="New password"
          placeholderTextColor="#6B7280"
          secureTextEntry
        />

        {settingsMessage ? (
          <Text style={styles.success}>{settingsMessage}</Text>
        ) : null}
        {settingsError ? (
          <Text style={styles.error}>{settingsError}</Text>
        ) : null}

        <TouchableOpacity
          style={[styles.smallButton, { marginTop: 10 }]}
          onPress={handleChangePassword}
        >
          <Text style={styles.smallButtonText}>Update password</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity
          style={[styles.smallButton, styles.deleteButton]}
          onPress={confirmDeleteAccount}
        >
          <Text style={styles.deleteButtonText}>Delete account</Text>
        </TouchableOpacity>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#060606",
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  center: {
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    color: "white",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#00D4FF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: "700",
    color: "black",
  },
  changePhotoText: {
    color: "#9CA3AF",
    marginTop: 8,
    fontSize: 12,
  },
  email: {
    color: "#D1D5DB",
    marginTop: 8,
  },
  card: {
    backgroundColor: "#111827",
    padding: 16,
    borderRadius: 12,
    borderColor: "#1F2937",
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },
  label: {
    color: "#9CA3AF",
    fontSize: 14,
  },
  input: {
    backgroundColor: "#030712",
    color: "white",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 6,
    fontSize: 14,
  },
  muted: {
    color: "#6B7280",
    marginTop: 8,
    fontSize: 12,
  },
  favoriteItem: {
    color: "#E5E7EB",
    fontSize: 14,
    marginTop: 4,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#4B5563",
    marginRight: 8,
    marginBottom: 8,
  },
  chipSelected: {
    backgroundColor: "#00D4FF",
    borderColor: "#00D4FF",
  },
  chipText: {
    color: "#D1D5DB",
    fontSize: 12,
  },
  chipTextSelected: {
    color: "#000",
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  statBox: {
    alignItems: "center",
    flex: 1,
  },
  statNumber: {
    color: "white",
    fontSize: 20,
    fontWeight: "700",
  },
  statLabel: {
    color: "#9CA3AF",
    fontSize: 12,
    marginTop: 2,
  },
  smallButton: {
    backgroundColor: "#1D4ED8",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 4,
  },
  smallButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: "#1F2937",
    marginVertical: 12,
  },
  deleteButton: {
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#DC2626",
  },
  deleteButtonText: {
    color: "#FCA5A5",
    fontWeight: "600",
    fontSize: 14,
  },
  success: {
    color: "#34D399",
    fontSize: 12,
    marginTop: 6,
  },
  error: {
    color: "#F87171",
    fontSize: 12,
    marginTop: 6,
  },
  logoutButton: {
    backgroundColor: "#DC2626",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  logoutText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
});
