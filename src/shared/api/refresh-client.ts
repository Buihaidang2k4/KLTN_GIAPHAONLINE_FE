import axios from "axios";
import { currentLocale } from "@/shared/i18n";

export const apiRefresh = axios.create({
    baseURL: "/api",
    withCredentials: true
});

apiRefresh.interceptors.request.use((config) => {
    config.headers["Accept-Language"] = currentLocale();
    return config;
});