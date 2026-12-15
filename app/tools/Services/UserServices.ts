import { homefyInstance, homefyInstanceForm, homefyInstancePut, homefyInstanceGet } from './configAxios'

export const Service = {
    createUserApi,
    loginApi,
    getRefeshTokenApi,
    userLikeApi,
    userRemoveLikeApi,
    logoutApi,
    authorizationApi,
    forgotPasswordApi,
    resetPasswordApi,
    updateUserProfileApi,
    getUserProfileApi,
    getUserNotificationsApi,
    markNotificationReadApi,
    markAllNotificationsReadApi,
    changePasswordApi
}
const servicePattern = {
    createUser: 'users/create',
    login:'users/token',
    getRefeshToken:'users/refresh_token',
    userLike:'room/favorite/add',
    userRemoveLike:'room/favorite/remove',
    logout:'users/revoke_token',
    authorization:'',
    forgotPassword:'users/forgot-password',
    resetPassword:'users/reset-password',
    updateUserProfile:'users/profile/me/update',
    getUserProfile:'users/profile/me',
    getUserNotifications:'notification/notifications',
    markAllNotificationsRead:'notification/notifications/read-all',
    changePassword:'users/change_password'
}

function createUserApi(data:any) {
    return homefyInstance.post(servicePattern.createUser, data);
}
function loginApi(data:any) {
    return homefyInstance.post(servicePattern.login, data);
}
function getRefeshTokenApi(data:any) {
    return homefyInstance.post(servicePattern.getRefeshToken, data);
}
function userLikeApi(data:any) {
    return homefyInstance.post(servicePattern.userLike, data);
}
function userRemoveLikeApi(data:any) {
    return homefyInstance.post(servicePattern.userRemoveLike, data);
}
function logoutApi(data:any) {
    return homefyInstance.post(servicePattern.logout, data);
}
function authorizationApi(data:any) {
    return homefyInstance.post(servicePattern.authorization, data);
}
function forgotPasswordApi(data:any) {
    return homefyInstance.post(servicePattern.forgotPassword, data);
}
function resetPasswordApi(data:any) {
    return homefyInstance.post(servicePattern.resetPassword, data);
}
function updateUserProfileApi(data:any) {
    return homefyInstancePut.put(servicePattern.updateUserProfile, data);
}
function getUserProfileApi() {
    return homefyInstanceGet.get(servicePattern.getUserProfile);
}
// Lịch sử notification của user đang login, đi qua gateway: /api/v1/notification/notifications
function getUserNotificationsApi(page: number = 0, size: number = 10) {
    return homefyInstanceGet.get(servicePattern.getUserNotifications, { params: { page, size } });
}
// Đánh dấu 1 notification đã đọc (backend chặn đọc hộ: chỉ update nếu noti thuộc user trong JWT)
function markNotificationReadApi(id: string) {
    return homefyInstancePut.put(`${servicePattern.getUserNotifications}/${id}/read`);
}
// Đánh dấu TẤT CẢ notification đã đọc
function markAllNotificationsReadApi() {
    return homefyInstancePut.put(servicePattern.markAllNotificationsRead);
}
function changePasswordApi(data:any) {
    return homefyInstancePut.put(servicePattern.changePassword, data);
}
