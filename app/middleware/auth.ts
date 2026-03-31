export default defineNuxtRouteMiddleware((to, from) => {
    const authStore = useAuthStore();
    const userStore = useUserStore();

    // Check if user is authenticated (has token and user data)
    const isAuthenticated = authStore.token && authStore.authUser?.id;
    
    // Allow visitors to browse and see cards/lists
    // The individual actions (clicking cards, favorites, etc.) will show login modal
    const isVisitor = userStore.isVisitor;

    // If not authenticated AND not a visitor, redirect to login
    if (!isAuthenticated && !isVisitor) {
        // Save the intended destination to redirect back after login
        authStore.setRouteFrom(to.fullPath);

        return navigateTo('/login');
    }
});
