export default defineEventHandler(async (event) => {
    // Logout is handled on client-side by removing token
    // This endpoint can be used for additional cleanup if needed

    return {
        success: true,
        message: 'Logged out successfully'
    }
})
