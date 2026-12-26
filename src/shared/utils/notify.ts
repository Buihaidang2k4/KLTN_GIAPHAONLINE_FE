import { toast } from "vue-sonner";

export const notify = {
  success: (title: string, message?: string) => {
    toast.success(title, {
      description: message,
      duration: 2000,
    });
  },

  error: (title: string, message?: string) => {
    toast.error(title, {
      description: message,
      duration: 2000,
    });
  },

  info: (title: string, message?: string) => {
    toast(title, {
      description: message,
      duration: 2000,
    });
  },

  warning: (title: string, message?: string) => {
    toast.warning(title, {
      description: message,
      duration: 2000,
    });
  },
};
