export const authService = {
  logout: async () => {
    // Simulate auth token cleanup
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { success: true };
  },
};
