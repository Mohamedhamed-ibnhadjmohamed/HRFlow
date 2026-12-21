
import { createSlice } from "@reduxjs/toolkit";

// Récupération de l'utilisateur sauvegardé
const savedUser = localStorage.getItem("user");

let parsedUser = null;

try {
  parsedUser = savedUser ? JSON.parse(savedUser) : null;
} catch {
  localStorage.removeItem("user");
}

// État initial
const initialState = {
  user: parsedUser,
  token: localStorage.getItem("token") || null,
};

// Création du Slice d'authentification
export const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    // Connexion réussie
    loginSuccess: (state, action) => {
      const { token, user } = action.payload;

      state.token = token;
      state.user = user;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
    },

    // Déconnexion
    logout: (state) => {
      state.user = null;
      state.token = null;

      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
  },
});

// Export des actions
export const { loginSuccess, logout } = authSlice.actions;

// Export du reducer
export default authSlice.reducer;
