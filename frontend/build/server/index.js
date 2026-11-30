import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { PassThrough } from "node:stream";
import { createReadableStreamFromReadable } from "@react-router/node";
import { ServerRouter, useNavigate, UNSAFE_withComponentProps, Outlet, UNSAFE_withErrorBoundaryProps, isRouteErrorResponse, Meta, Links, ScrollRestoration, Scripts, Link, Navigate, useSearchParams } from "react-router";
import { isbot } from "isbot";
import { renderToPipeableStream } from "react-dom/server";
import { toast, Toaster } from "sonner";
import * as React from "react";
import { createContext, useState, useEffect, useContext } from "react";
import axios, { isAxiosError } from "axios";
import { QueryClientProvider, QueryClient, useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { XIcon, PanelLeftIcon, Package, PackageX, Edit3, Package2, ChevronRight, PackageCheck, SquareArrowOutUpRight, Truck, ArrowUp, RotateCw, MinusIcon, ChevronDownIcon, CheckIcon, ChevronUpIcon, ScanQrCode } from "lucide-react";
import * as SheetPrimitive from "@radix-ui/react-dialog";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import * as LabelPrimitive from "@radix-ui/react-label";
import { useFormStatus } from "react-dom";
import { Drawer as Drawer$1 } from "vaul";
import { OTPInput, OTPInputContext } from "input-otp";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Scanner } from "@yudiel/react-qr-scanner";
const streamTimeout = 5e3;
function handleRequest(request, responseStatusCode, responseHeaders, routerContext, loadContext) {
  if (request.method.toUpperCase() === "HEAD") {
    return new Response(null, {
      status: responseStatusCode,
      headers: responseHeaders
    });
  }
  return new Promise((resolve, reject) => {
    let shellRendered = false;
    let userAgent = request.headers.get("user-agent");
    let readyOption = userAgent && isbot(userAgent) || routerContext.isSpaMode ? "onAllReady" : "onShellReady";
    let timeoutId = setTimeout(
      () => abort(),
      streamTimeout + 1e3
    );
    const { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsx(ServerRouter, { context: routerContext, url: request.url }),
      {
        [readyOption]() {
          shellRendered = true;
          const body = new PassThrough({
            final(callback) {
              clearTimeout(timeoutId);
              timeoutId = void 0;
              callback();
            }
          });
          const stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html");
          pipe(body);
          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          );
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500;
          if (shellRendered) {
            console.error(error);
          }
        }
      }
    );
  });
}
const entryServer = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: handleRequest,
  streamTimeout
}, Symbol.toStringTag, { value: "Module" }));
var ShipmentStatus = /* @__PURE__ */ ((ShipmentStatus2) => {
  ShipmentStatus2["Placed"] = "placed";
  ShipmentStatus2["InTransit"] = "in_transit";
  ShipmentStatus2["OutForDelivery"] = "out_for_delivery";
  ShipmentStatus2["Delivered"] = "delivered";
  ShipmentStatus2["Cancelled"] = "cancelled";
  return ShipmentStatus2;
})(ShipmentStatus || {});
class HttpClient {
  instance;
  securityData = null;
  securityWorker;
  secure;
  format;
  constructor({ securityWorker, secure, format, ...axiosConfig } = {}) {
    this.instance = axios.create({ ...axiosConfig, baseURL: axiosConfig.baseURL || "" });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }
  setSecurityData = (data) => {
    this.securityData = data;
  };
  mergeRequestParams(params1, params2) {
    const method = params1.method || params2 && params2.method;
    return {
      ...this.instance.defaults,
      ...params1,
      ...params2 || {},
      headers: {
        ...method && this.instance.defaults.headers[method.toLowerCase()] || {},
        ...params1.headers || {},
        ...params2 && params2.headers || {}
      }
    };
  }
  stringifyFormItem(formItem) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }
  createFormData(input) {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent = property instanceof Array ? property : [property];
      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(key, isFileType ? formItem : this.stringifyFormItem(formItem));
      }
      return formData;
    }, new FormData());
  }
  request = async ({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }) => {
    const secureParams = (typeof secure === "boolean" ? secure : this.secure) && this.securityWorker && await this.securityWorker(this.securityData) || {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || void 0;
    if (type === "multipart/form-data" && body && body !== null && typeof body === "object") {
      body = this.createFormData(body);
    }
    if (type === "text/plain" && body && body !== null && typeof body !== "string") {
      body = JSON.stringify(body);
    }
    return this.instance.request({
      ...requestParams,
      headers: {
        ...requestParams.headers || {},
        ...type ? { "Content-Type": type } : {}
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path
    });
  };
}
class Api extends HttpClient {
  shipment = {
    /**
     * No description
     *
     * @tags Shipment
     * @name GetShipment
     * @summary Get Shipment
     * @request GET:/shipment/
     */
    getShipment: (query, params = {}) => this.request({
      path: `/shipment/`,
      method: "GET",
      query,
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Shipment
     * @name SubmitShipment
     * @summary Submit Shipment
     * @request POST:/shipment/
     * @secure
     */
    submitShipment: (data, params = {}) => this.request({
      path: `/shipment/`,
      method: "POST",
      body: data,
      secure: true,
      type: "application/json",
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Shipment
     * @name UpdateShipment
     * @summary Update Shipment
     * @request PATCH:/shipment/
     * @secure
     */
    updateShipment: (query, data, params = {}) => this.request({
      path: `/shipment/`,
      method: "PATCH",
      query,
      body: data,
      secure: true,
      type: "application/json",
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Shipment
     * @name AddTagToShipment
     * @summary Add Tag To Shipment
     * @request GET:/shipment/tag
     */
    addTagToShipment: (query, params = {}) => this.request({
      path: `/shipment/tag`,
      method: "GET",
      query,
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Shipment
     * @name RemoveTagFromShipment
     * @summary Remove Tag From Shipment
     * @request DELETE:/shipment/tag
     */
    removeTagFromShipment: (query, params = {}) => this.request({
      path: `/shipment/tag`,
      method: "DELETE",
      query,
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Shipment
     * @name CancelShipment
     * @summary Cancel Shipment
     * @request GET:/shipment/cancel
     * @secure
     */
    cancelShipment: (query, params = {}) => this.request({
      path: `/shipment/cancel`,
      method: "GET",
      query,
      secure: true,
      format: "json",
      ...params
    })
  };
  seller = {
    /**
     * No description
     *
     * @tags Seller
     * @name RegisterSeller
     * @summary Register Seller
     * @request POST:/seller/signup
     */
    registerSeller: (data, params = {}) => this.request({
      path: `/seller/signup`,
      method: "POST",
      body: data,
      type: "application/json",
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Seller
     * @name LoginSeller
     * @summary Login Seller
     * @request POST:/seller/token
     */
    loginSeller: (data, params = {}) => this.request({
      path: `/seller/token`,
      method: "POST",
      body: data,
      type: "application/x-www-form-urlencoded",
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Seller
     * @name GetSellerProfile
     * @summary Get Seller Profile
     * @request GET:/seller/me
     * @secure
     */
    getSellerProfile: (params = {}) => this.request({
      path: `/seller/me`,
      method: "GET",
      secure: true,
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Seller
     * @name GetShipments
     * @summary Get Shipments
     * @request GET:/seller/shipments
     * @secure
     */
    getShipments: (params = {}) => this.request({
      path: `/seller/shipments`,
      method: "GET",
      secure: true,
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Seller
     * @name ForgotPassword
     * @summary Forgot Password
     * @request GET:/seller/forgot_password
     */
    forgotPassword: (query, params = {}) => this.request({
      path: `/seller/forgot_password`,
      method: "GET",
      query,
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Seller
     * @name GetResetPasswordForm
     * @summary Get Reset Password Form
     * @request GET:/seller/reset_password_form
     */
    getResetPasswordForm: (query, params = {}) => this.request({
      path: `/seller/reset_password_form`,
      method: "GET",
      query,
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Seller
     * @name ResetPassword
     * @summary Reset Password
     * @request POST:/seller/reset_password
     */
    resetPassword: (query, data, params = {}) => this.request({
      path: `/seller/reset_password`,
      method: "POST",
      query,
      body: data,
      type: "application/x-www-form-urlencoded",
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Seller
     * @name LogoutSeller
     * @summary Logout Seller
     * @request GET:/seller/logout
     * @secure
     */
    logoutSeller: (params = {}) => this.request({
      path: `/seller/logout`,
      method: "GET",
      secure: true,
      format: "json",
      ...params
    })
  };
  partner = {
    /**
     * No description
     *
     * @tags Delivery Partner
     * @name RegisterDeliveryPartner
     * @summary Register Delivery Partner
     * @request POST:/partner/signup
     */
    registerDeliveryPartner: (data, params = {}) => this.request({
      path: `/partner/signup`,
      method: "POST",
      body: data,
      type: "application/json",
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Delivery Partner
     * @name LoginDeliveryPartner
     * @summary Login Delivery Partner
     * @request POST:/partner/token
     */
    loginDeliveryPartner: (data, params = {}) => this.request({
      path: `/partner/token`,
      method: "POST",
      body: data,
      type: "application/x-www-form-urlencoded",
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Delivery Partner
     * @name GetDeliveryPartnerProfile
     * @summary Get Delivery Partner Profile
     * @request GET:/partner/me
     * @secure
     */
    getDeliveryPartnerProfile: (params = {}) => this.request({
      path: `/partner/me`,
      method: "GET",
      secure: true,
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Delivery Partner
     * @name GetShipments
     * @summary Get Shipments
     * @request GET:/partner/shipments
     * @secure
     */
    getShipments: (params = {}) => this.request({
      path: `/partner/shipments`,
      method: "GET",
      secure: true,
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Delivery Partner
     * @name UpdateDeliveryPartner
     * @summary Update Delivery Partner
     * @request POST:/partner/
     * @secure
     */
    updateDeliveryPartner: (data, params = {}) => this.request({
      path: `/partner/`,
      method: "POST",
      body: data,
      secure: true,
      type: "application/json",
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Delivery Partner
     * @name ForgotPassword
     * @summary Forgot Password
     * @request GET:/partner/forgot_password
     */
    forgotPassword: (query, params = {}) => this.request({
      path: `/partner/forgot_password`,
      method: "GET",
      query,
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Delivery Partner
     * @name GetResetPasswordForm
     * @summary Get Reset Password Form
     * @request GET:/partner/reset_password_form
     */
    getResetPasswordForm: (query, params = {}) => this.request({
      path: `/partner/reset_password_form`,
      method: "GET",
      query,
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Delivery Partner
     * @name ResetPassword
     * @summary Reset Password
     * @request POST:/partner/reset_password
     */
    resetPassword: (query, data, params = {}) => this.request({
      path: `/partner/reset_password`,
      method: "POST",
      query,
      body: data,
      type: "application/x-www-form-urlencoded",
      format: "json",
      ...params
    }),
    /**
     * No description
     *
     * @tags Delivery Partner
     * @name LogoutDeliveryPartner
     * @summary Logout Delivery Partner
     * @request GET:/partner/logout
     * @secure
     */
    logoutDeliveryPartner: (params = {}) => this.request({
      path: `/partner/logout`,
      method: "GET",
      secure: true,
      format: "json",
      ...params
    })
  };
}
const api = new Api({
  baseURL: "http://localhost:8000",
  securityWorker: (token) => {
    if (token) {
      return {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };
    }
    return {};
  }
});
const AuthContext = createContext({
  login: async () => {
  },
  logout: () => {
  }
});
function AuthProvider({ children }) {
  const [token, setToken] = useState();
  const [user, setUser] = useState();
  const navigate = useNavigate();
  useEffect(() => {
    const token2 = localStorage.getItem("token");
    if (token2) {
      setToken(token2);
      setUser(localStorage.getItem("user"));
      api.setSecurityData(token2);
    } else {
      setToken(null);
    }
  }, []);
  async function login2(user_type, email, password) {
    try {
      const loginUser = user_type === "seller" ? api.seller.loginSeller : api.partner.loginDeliveryPartner;
      const { data } = await loginUser({ username: email, password });
      if (data?.access_token) {
        setToken(data.access_token);
        setUser(user_type);
        api.setSecurityData(data.access_token);
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("user", user_type);
        navigate("/dashboard");
      }
    } catch (error) {
      toast.error("Login failed. Please check your credentials.");
    }
  }
  function logout() {
    api.seller.logoutSeller();
    setToken(null);
    setUser(void 0);
    api.setSecurityData(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
  return /* @__PURE__ */ jsx(AuthContext.Provider, { value: { token, user, login: login2, logout }, children: token === void 0 ? /* @__PURE__ */ jsx("div", { children: "Loading..." }) : children });
}
const links = () => [{
  rel: "preconnect",
  href: "https://fonts.googleapis.com"
}, {
  rel: "preconnect",
  href: "https://fonts.gstatic.com",
  crossOrigin: "anonymous"
}, {
  rel: "stylesheet",
  href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap"
}];
function Layout({
  children
}) {
  return /* @__PURE__ */ jsxs("html", {
    lang: "en",
    children: [/* @__PURE__ */ jsxs("head", {
      children: [/* @__PURE__ */ jsx("meta", {
        charSet: "utf-8"
      }), /* @__PURE__ */ jsx("meta", {
        name: "viewport",
        content: "width=device-width, initial-scale=1"
      }), /* @__PURE__ */ jsx(Meta, {}), /* @__PURE__ */ jsx(Links, {})]
    }), /* @__PURE__ */ jsxs("body", {
      children: [children, /* @__PURE__ */ jsx(Toaster, {}), /* @__PURE__ */ jsx(ScrollRestoration, {}), /* @__PURE__ */ jsx(Scripts, {})]
    })]
  });
}
const root = UNSAFE_withComponentProps(function App() {
  return /* @__PURE__ */ jsx(AuthProvider, {
    children: /* @__PURE__ */ jsx(QueryClientProvider, {
      client: new QueryClient(),
      children: /* @__PURE__ */ jsx(Outlet, {})
    })
  });
});
const ErrorBoundary = UNSAFE_withErrorBoundaryProps(function ErrorBoundary2({
  error
}) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack;
  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details = error.status === 404 ? "The requested page could not be found." : error.statusText || details;
  }
  return /* @__PURE__ */ jsxs("main", {
    className: "pt-16 p-4 container mx-auto",
    children: [/* @__PURE__ */ jsx("h1", {
      children: message
    }), /* @__PURE__ */ jsx("p", {
      children: details
    }), stack]
  });
});
const route0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ErrorBoundary,
  Layout,
  default: root,
  links
}, Symbol.toStringTag, { value: "Module" }));
function cn(...inputs) {
  return twMerge(clsx(inputs));
}
function getLatestStatus(shipment) {
  return shipment.timeline[shipment.timeline.length - 1].status;
}
function getShipmentsCountWithStatus(shipments, status) {
  console.log(shipments);
  return shipments.filter((shipment) => getLatestStatus(shipment) === status).length;
}
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        destructive: "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot : "button";
  return /* @__PURE__ */ jsx(
    Comp,
    {
      "data-slot": "button",
      className: cn(buttonVariants({ variant, size, className })),
      ...props
    }
  );
}
function meta({}) {
  return [{
    title: "New React Router App"
  }, {
    name: "description",
    content: "Welcome to React Router!"
  }];
}
const home = UNSAFE_withComponentProps(function Home() {
  return /* @__PURE__ */ jsxs("div", {
    className: "flex flex-col items-center justify-center min-h-screen py-2",
    children: [/* @__PURE__ */ jsx("h1", {
      className: "text-6xl font-bold",
      children: "Welcome to FastShip"
    }), /* @__PURE__ */ jsx("p", {
      className: "mt-3 text-2xl mb-4",
      children: "Start your journey with us right now!"
    }), /* @__PURE__ */ jsx(Button, {
      className: "mt-5",
      asChild: true,
      children: /* @__PURE__ */ jsx(Link, {
        to: "/seller/login",
        children: "Seller Login"
      })
    }), /* @__PURE__ */ jsx(Button, {
      className: "mt-5",
      asChild: true,
      children: /* @__PURE__ */ jsx(Link, {
        to: "/partner/login",
        children: "Delivery Partner Login"
      })
    })]
  });
});
const route1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: home,
  meta
}, Symbol.toStringTag, { value: "Module" }));
const MOBILE_BREAKPOINT = 768;
function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(void 0);
  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return !!isMobile;
}
function Input({ className, type, ...props }) {
  return /* @__PURE__ */ jsx(
    "input",
    {
      type,
      "data-slot": "input",
      className: cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      ),
      ...props
    }
  );
}
function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SeparatorPrimitive.Root,
    {
      "data-slot": "separator-root",
      decorative,
      orientation,
      className: cn(
        "bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
        className
      ),
      ...props
    }
  );
}
function Sheet({ ...props }) {
  return /* @__PURE__ */ jsx(SheetPrimitive.Root, { "data-slot": "sheet", ...props });
}
function SheetPortal({
  ...props
}) {
  return /* @__PURE__ */ jsx(SheetPrimitive.Portal, { "data-slot": "sheet-portal", ...props });
}
function SheetOverlay({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Overlay,
    {
      "data-slot": "sheet-overlay",
      className: cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      ),
      ...props
    }
  );
}
function SheetContent({
  className,
  children,
  side = "right",
  ...props
}) {
  return /* @__PURE__ */ jsxs(SheetPortal, { children: [
    /* @__PURE__ */ jsx(SheetOverlay, {}),
    /* @__PURE__ */ jsxs(
      SheetPrimitive.Content,
      {
        "data-slot": "sheet-content",
        className: cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out fixed z-50 flex flex-col gap-4 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500",
          side === "right" && "data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm",
          side === "left" && "data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm",
          side === "top" && "data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top inset-x-0 top-0 h-auto border-b",
          side === "bottom" && "data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 h-auto border-t",
          className
        ),
        ...props,
        children: [
          children,
          /* @__PURE__ */ jsxs(SheetPrimitive.Close, { className: "ring-offset-background focus:ring-ring data-[state=open]:bg-secondary absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none", children: [
            /* @__PURE__ */ jsx(XIcon, { className: "size-4" }),
            /* @__PURE__ */ jsx("span", { className: "sr-only", children: "Close" })
          ] })
        ]
      }
    )
  ] });
}
function SheetHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sheet-header",
      className: cn("flex flex-col gap-1.5 p-4", className),
      ...props
    }
  );
}
function SheetTitle({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Title,
    {
      "data-slot": "sheet-title",
      className: cn("text-foreground font-semibold", className),
      ...props
    }
  );
}
function SheetDescription({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Description,
    {
      "data-slot": "sheet-description",
      className: cn("text-muted-foreground text-sm", className),
      ...props
    }
  );
}
function TooltipProvider({
  delayDuration = 0,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    TooltipPrimitive.Provider,
    {
      "data-slot": "tooltip-provider",
      delayDuration,
      ...props
    }
  );
}
function Tooltip({
  ...props
}) {
  return /* @__PURE__ */ jsx(TooltipProvider, { children: /* @__PURE__ */ jsx(TooltipPrimitive.Root, { "data-slot": "tooltip", ...props }) });
}
function TooltipTrigger({
  ...props
}) {
  return /* @__PURE__ */ jsx(TooltipPrimitive.Trigger, { "data-slot": "tooltip-trigger", ...props });
}
function TooltipContent({
  className,
  sideOffset = 0,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsx(TooltipPrimitive.Portal, { children: /* @__PURE__ */ jsxs(
    TooltipPrimitive.Content,
    {
      "data-slot": "tooltip-content",
      sideOffset,
      className: cn(
        "bg-primary text-primary-foreground animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-fit origin-(--radix-tooltip-content-transform-origin) rounded-md px-3 py-1.5 text-xs text-balance",
        className
      ),
      ...props,
      children: [
        children,
        /* @__PURE__ */ jsx(TooltipPrimitive.Arrow, { className: "bg-primary fill-primary z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px]" })
      ]
    }
  ) });
}
const SIDEBAR_COOKIE_NAME = "sidebar_state";
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const SIDEBAR_WIDTH = "16rem";
const SIDEBAR_WIDTH_MOBILE = "18rem";
const SIDEBAR_WIDTH_ICON = "3rem";
const SIDEBAR_KEYBOARD_SHORTCUT = "b";
const SidebarContext = React.createContext(null);
function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }
  return context;
}
function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  style,
  children,
  ...props
}) {
  const isMobile = useIsMobile();
  const [openMobile, setOpenMobile] = React.useState(false);
  const [_open, _setOpen] = React.useState(defaultOpen);
  const open = openProp ?? _open;
  const setOpen = React.useCallback(
    (value) => {
      const openState = typeof value === "function" ? value(open) : value;
      if (setOpenProp) {
        setOpenProp(openState);
      } else {
        _setOpen(openState);
      }
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
    },
    [setOpenProp, open]
  );
  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open2) => !open2) : setOpen((open2) => !open2);
  }, [isMobile, setOpen, setOpenMobile]);
  React.useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);
  const state = open ? "expanded" : "collapsed";
  const contextValue = React.useMemo(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar]
  );
  return /* @__PURE__ */ jsx(SidebarContext.Provider, { value: contextValue, children: /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 0, children: /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sidebar-wrapper",
      style: {
        "--sidebar-width": SIDEBAR_WIDTH,
        "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
        ...style
      },
      className: cn(
        "group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex min-h-svh w-full",
        className
      ),
      ...props,
      children
    }
  ) }) });
}
function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  ...props
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();
  if (collapsible === "none") {
    return /* @__PURE__ */ jsx(
      "div",
      {
        "data-slot": "sidebar",
        className: cn(
          "bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) flex-col",
          className
        ),
        ...props,
        children
      }
    );
  }
  if (isMobile) {
    return /* @__PURE__ */ jsx(Sheet, { open: openMobile, onOpenChange: setOpenMobile, ...props, children: /* @__PURE__ */ jsxs(
      SheetContent,
      {
        "data-sidebar": "sidebar",
        "data-slot": "sidebar",
        "data-mobile": "true",
        className: "bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0 [&>button]:hidden",
        style: {
          "--sidebar-width": SIDEBAR_WIDTH_MOBILE
        },
        side,
        children: [
          /* @__PURE__ */ jsxs(SheetHeader, { className: "sr-only", children: [
            /* @__PURE__ */ jsx(SheetTitle, { children: "Sidebar" }),
            /* @__PURE__ */ jsx(SheetDescription, { children: "Displays the mobile sidebar." })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "flex h-full w-full flex-col", children })
        ]
      }
    ) });
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "group peer text-sidebar-foreground hidden md:block",
      "data-state": state,
      "data-collapsible": state === "collapsed" ? collapsible : "",
      "data-variant": variant,
      "data-side": side,
      "data-slot": "sidebar",
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            "data-slot": "sidebar-gap",
            className: cn(
              "relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear",
              "group-data-[collapsible=offcanvas]:w-0",
              "group-data-[side=right]:rotate-180",
              variant === "floating" || variant === "inset" ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
            )
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            "data-slot": "sidebar-container",
            className: cn(
              "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex",
              side === "left" ? "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]" : "right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
              // Adjust the padding for floating and inset variants.
              variant === "floating" || variant === "inset" ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
              className
            ),
            ...props,
            children: /* @__PURE__ */ jsx(
              "div",
              {
                "data-sidebar": "sidebar",
                "data-slot": "sidebar-inner",
                className: "bg-sidebar group-data-[variant=floating]:border-sidebar-border flex h-full w-full flex-col group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:shadow-sm",
                children
              }
            )
          }
        )
      ]
    }
  );
}
function SidebarTrigger({
  className,
  onClick,
  ...props
}) {
  const { toggleSidebar } = useSidebar();
  return /* @__PURE__ */ jsxs(
    Button,
    {
      "data-sidebar": "trigger",
      "data-slot": "sidebar-trigger",
      variant: "ghost",
      size: "icon",
      className: cn("size-7", className),
      onClick: (event) => {
        onClick?.(event);
        toggleSidebar();
      },
      ...props,
      children: [
        /* @__PURE__ */ jsx(PanelLeftIcon, {}),
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: "Toggle Sidebar" })
      ]
    }
  );
}
function SidebarInset({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "main",
    {
      "data-slot": "sidebar-inset",
      className: cn(
        "bg-background relative flex w-full flex-1 flex-col",
        "md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2",
        className
      ),
      ...props
    }
  );
}
function SidebarHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sidebar-header",
      "data-sidebar": "header",
      className: cn("flex flex-col gap-2 p-2", className),
      ...props
    }
  );
}
function SidebarContent({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sidebar-content",
      "data-sidebar": "content",
      className: cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden",
        className
      ),
      ...props
    }
  );
}
function SidebarGroup({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sidebar-group",
      "data-sidebar": "group",
      className: cn("relative flex w-full min-w-0 flex-col p-2", className),
      ...props
    }
  );
}
function SidebarMenu({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "ul",
    {
      "data-slot": "sidebar-menu",
      "data-sidebar": "menu",
      className: cn("flex w-full min-w-0 flex-col gap-1", className),
      ...props
    }
  );
}
function SidebarMenuItem({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "li",
    {
      "data-slot": "sidebar-menu-item",
      "data-sidebar": "menu-item",
      className: cn("group/menu-item relative", className),
      ...props
    }
  );
}
const sidebarMenuButtonVariants = cva(
  "peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-hidden ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        outline: "bg-background shadow-[0_0_0_1px_hsl(var(--sidebar-border))] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_hsl(var(--sidebar-accent))]"
      },
      size: {
        default: "h-8 text-sm",
        sm: "h-7 text-xs",
        lg: "h-12 text-sm group-data-[collapsible=icon]:p-0!"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}) {
  const Comp = asChild ? Slot : "button";
  const { isMobile, state } = useSidebar();
  const button = /* @__PURE__ */ jsx(
    Comp,
    {
      "data-slot": "sidebar-menu-button",
      "data-sidebar": "menu-button",
      "data-size": size,
      "data-active": isActive,
      className: cn(sidebarMenuButtonVariants({ variant, size }), className),
      ...props
    }
  );
  if (!tooltip) {
    return button;
  }
  if (typeof tooltip === "string") {
    tooltip = {
      children: tooltip
    };
  }
  return /* @__PURE__ */ jsxs(Tooltip, { children: [
    /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: button }),
    /* @__PURE__ */ jsx(
      TooltipContent,
      {
        side: "right",
        align: "center",
        hidden: state !== "collapsed" || isMobile,
        ...tooltip
      }
    )
  ] });
}
function AppSidebar({ currentRoute, ...props }) {
  const { user } = useContext(AuthContext);
  const menuItems = [
    {
      title: "Dashboard",
      url: "/dashboard"
    },
    {
      title: "Account",
      url: "/account"
    }
  ];
  return /* @__PURE__ */ jsxs(Sidebar, { variant: "floating", ...props, children: [
    /* @__PURE__ */ jsx(SidebarHeader, { children: /* @__PURE__ */ jsx(SidebarMenu, { children: /* @__PURE__ */ jsx(SidebarMenuItem, { children: /* @__PURE__ */ jsx(SidebarMenuButton, { size: "lg", asChild: true, children: /* @__PURE__ */ jsxs("a", { href: "#", children: [
      /* @__PURE__ */ jsx("div", { className: "flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground", children: /* @__PURE__ */ jsx(Package, { className: "size-4" }) }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-0.5 leading-none", children: [
        /* @__PURE__ */ jsx("span", { className: "font-semibold", children: "FastShip" }),
        /* @__PURE__ */ jsx("span", { className: "", children: "DMS" })
      ] })
    ] }) }) }) }) }),
    /* @__PURE__ */ jsx(SidebarContent, { children: /* @__PURE__ */ jsx(SidebarGroup, { children: /* @__PURE__ */ jsxs(SidebarMenu, { className: "gap-1", children: [
      menuItems.map((item) => /* @__PURE__ */ jsx(SidebarMenuItem, { children: /* @__PURE__ */ jsx(SidebarMenuButton, { asChild: true, isActive: currentRoute === item.title, children: /* @__PURE__ */ jsx("a", { href: item.url, children: item.title }) }) }, item.title)),
      user === "seller" && /* @__PURE__ */ jsx(SidebarMenuItem, { children: /* @__PURE__ */ jsx(SidebarMenuButton, { asChild: true, isActive: currentRoute === "Submit Shipment", children: /* @__PURE__ */ jsx("a", { href: "/submit-shipment", children: "Submit Shipment" }) }) }),
      user === "partner" && /* @__PURE__ */ jsx(SidebarMenuItem, { children: /* @__PURE__ */ jsx(SidebarMenuButton, { asChild: true, isActive: currentRoute === "Update Shipment", children: /* @__PURE__ */ jsx("a", { href: "/update-shipment", children: "Update Shipment" }) }) })
    ] }) }) })
  ] });
}
function Dialog({
  ...props
}) {
  return /* @__PURE__ */ jsx(SheetPrimitive.Root, { "data-slot": "dialog", ...props });
}
function DialogTrigger({
  ...props
}) {
  return /* @__PURE__ */ jsx(SheetPrimitive.Trigger, { "data-slot": "dialog-trigger", ...props });
}
function DialogPortal({
  ...props
}) {
  return /* @__PURE__ */ jsx(SheetPrimitive.Portal, { "data-slot": "dialog-portal", ...props });
}
function DialogOverlay({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Overlay,
    {
      "data-slot": "dialog-overlay",
      className: cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      ),
      ...props
    }
  );
}
function DialogContent({
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsxs(DialogPortal, { "data-slot": "dialog-portal", children: [
    /* @__PURE__ */ jsx(DialogOverlay, {}),
    /* @__PURE__ */ jsxs(
      SheetPrimitive.Content,
      {
        "data-slot": "dialog-content",
        className: cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg",
          className
        ),
        ...props,
        children: [
          children,
          /* @__PURE__ */ jsxs(SheetPrimitive.Close, { className: "ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", children: [
            /* @__PURE__ */ jsx(XIcon, {}),
            /* @__PURE__ */ jsx("span", { className: "sr-only", children: "Close" })
          ] })
        ]
      }
    )
  ] });
}
function DialogHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "dialog-header",
      className: cn("flex flex-col gap-2 text-center sm:text-left", className),
      ...props
    }
  );
}
function DialogTitle({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Title,
    {
      "data-slot": "dialog-title",
      className: cn("text-lg leading-none font-semibold", className),
      ...props
    }
  );
}
function DialogDescription({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Description,
    {
      "data-slot": "dialog-description",
      className: cn("text-muted-foreground text-sm", className),
      ...props
    }
  );
}
function Card({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "card",
      className: cn(
        "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
        className
      ),
      ...props
    }
  );
}
function CardHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "card-header",
      className: cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 has-[data-slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className
      ),
      ...props
    }
  );
}
function CardContent({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "card-content",
      className: cn("px-6", className),
      ...props
    }
  );
}
function CardFooter({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "card-footer",
      className: cn("flex items-center px-6 [.border-t]:pt-6", className),
      ...props
    }
  );
}
const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary: "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive: "border-transparent bg-destructive text-white [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/70",
        outline: "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
function Badge({
  className,
  variant,
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot : "span";
  return /* @__PURE__ */ jsx(
    Comp,
    {
      "data-slot": "badge",
      className: cn(badgeVariants({ variant }), className),
      ...props
    }
  );
}
function Table({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "table-container",
      className: "relative w-full overflow-x-auto",
      children: /* @__PURE__ */ jsx(
        "table",
        {
          "data-slot": "table",
          className: cn("w-full caption-bottom text-sm", className),
          ...props
        }
      )
    }
  );
}
function TableHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "thead",
    {
      "data-slot": "table-header",
      className: cn("[&_tr]:border-b", className),
      ...props
    }
  );
}
function TableBody({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "tbody",
    {
      "data-slot": "table-body",
      className: cn("[&_tr:last-child]:border-0", className),
      ...props
    }
  );
}
function TableRow({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "tr",
    {
      "data-slot": "table-row",
      className: cn(
        "hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors",
        className
      ),
      ...props
    }
  );
}
function TableHead({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "th",
    {
      "data-slot": "table-head",
      className: cn(
        "text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      ),
      ...props
    }
  );
}
function TableCell({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "td",
    {
      "data-slot": "table-cell",
      className: cn(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      ),
      ...props
    }
  );
}
function ShipmentView({ shipment }) {
  const { user } = useContext(AuthContext);
  useQueryClient();
  const navigate = useNavigate();
  const details = [
    {
      "title": "Content",
      "description": shipment.content
    },
    {
      "title": "Weight",
      "description": `${shipment.weight} kg`
    },
    {
      "title": "Destination",
      "description": shipment.destination
    },
    {
      "title": "Estimated Delivery",
      "description": shipment.estimated_delivery.split("T")[0]
    }
  ];
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4 w-full max-w-[640px] relative", children: [
    /* @__PURE__ */ jsx("div", { className: "w-[80px] h-[80px] bg-gray-200 rounded-xl flex items-center justify-center", children: /* @__PURE__ */ jsx(Package, { size: 40 }) }),
    shipment.tags.length !== 0 && /* @__PURE__ */ jsx("div", { className: "flex gap-2", children: shipment.tags.map((tag, index) => /* @__PURE__ */ jsx(Badge, { variant: "secondary", children: tag.name }, index)) }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-4", children: details.map((item, index) => /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-1", children: [
      /* @__PURE__ */ jsx("h4", { className: "text-sm text-muted-foreground", children: item.title }),
      /* @__PURE__ */ jsx("p", { className: "text-l text-foreground font-medium", children: item.description })
    ] }, index)) }),
    /* @__PURE__ */ jsx("h4", { className: "text-sm text-muted-foreground", children: "Order History" }),
    /* @__PURE__ */ jsxs(Table, { className: "border rounded-l", children: [
      /* @__PURE__ */ jsx(TableHeader, { className: "bg-gray-100", children: /* @__PURE__ */ jsxs(TableRow, { children: [
        /* @__PURE__ */ jsx(TableHead, { children: "Date" }),
        /* @__PURE__ */ jsx(TableHead, { children: "Location" }),
        /* @__PURE__ */ jsx(TableHead, { children: "Status" }),
        /* @__PURE__ */ jsx(TableHead, { children: "Description" })
      ] }) }),
      /* @__PURE__ */ jsx(TableBody, { children: shipment.timeline.map((item, index) => /* @__PURE__ */ jsxs(TableRow, { children: [
        /* @__PURE__ */ jsx(TableCell, { children: `${item.created_at.split("T")[0]} ${item.created_at.split("T")[1].slice(0, 5)}` }),
        /* @__PURE__ */ jsx(TableCell, { children: item.location }),
        /* @__PURE__ */ jsx(TableCell, { children: item.status }),
        /* @__PURE__ */ jsx(TableCell, { children: item.description })
      ] }, index)) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex gap-4 justify-end", children: [
      user === "seller" && /* @__PURE__ */ jsxs(Button, { variant: "outline", children: [
        /* @__PURE__ */ jsx(PackageX, {}),
        "Cancel Shipment"
      ] }),
      user === "partner" && /* @__PURE__ */ jsxs(Button, { onClick: () => {
        navigate({
          pathname: "/update-shipment",
          search: `?id=${shipment.id}`
        });
      }, children: [
        /* @__PURE__ */ jsx(Edit3, {}),
        "Update Shipment Status"
      ] })
    ] })
  ] });
}
const statusColors = {
  placed: {
    bgColor: "bg-blue-500",
    outlineColor: "outline-blue-500"
  },
  in_transit: {
    bgColor: "bg-orange-500",
    outlineColor: "outline-orange-500"
  },
  out_for_delivery: {
    bgColor: "bg-lime-500",
    outlineColor: "outline-lime-500"
  },
  delivered: {
    bgColor: "bg-green-400",
    outlineColor: "outline-green-400"
  },
  cancelled: {
    bgColor: "bg-grey-600",
    outlineColor: "outline-grey-600"
  }
};
const statusIcons = {
  placed: /* @__PURE__ */ jsx(ArrowUp, { className: "size-5 text-primary-foreground" }),
  in_transit: /* @__PURE__ */ jsx(Truck, { className: "size-5 text-primary-foreground" }),
  out_for_delivery: /* @__PURE__ */ jsx(SquareArrowOutUpRight, { className: "size-5 text-primary-foreground" }),
  delivered: /* @__PURE__ */ jsx(PackageCheck, { className: "size-5 text-primary-foreground" }),
  cancelled: /* @__PURE__ */ jsx(PackageX, { className: "size-5 text-primary-foreground" })
};
function ShipmentCard({ shipment }) {
  const latestEvent = shipment.timeline[shipment.timeline.length - 1];
  const latestStatus = latestEvent.status;
  const statusColor = statusColors[latestStatus];
  return /* @__PURE__ */ jsxs(Card, { className: "shadow-none", children: [
    /* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsxs("div", { className: "flex items-center space-x-4", children: [
      /* @__PURE__ */ jsx("div", { className: "bg-secondary text-foreground flex size-16 items-center justify-center rounded-xl", children: /* @__PURE__ */ jsx(Package2, { className: "size-8" }) }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "text-gray-500", children: "Shipment Number" }),
        /* @__PURE__ */ jsx("p", { className: "font-l font-medium", children: shipment.id.slice(-10) })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx(CardContent, { className: "grid gap-4", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center space-x-4 rounded-xl p-[15px] bg-gray-100 relative", children: [
      /* @__PURE__ */ jsx("div", { className: "absolute left-[80px] top-0 bottom-0 w-0.5 bg-gray-300" }),
      /* @__PURE__ */ jsx("div", { "data-line": true, className: `absolute left-[80px] top-[24px] bottom-0 w-0.5 ${statusColor.bgColor}` }),
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col space-y-6 relative", children: [
        /* @__PURE__ */ jsx(TimelineEvent, { hasOutline: true, event: latestEvent, bgColor: statusColor.bgColor, outlineColor: statusColor.outlineColor }),
        shipment.timeline.length > 1 && /* @__PURE__ */ jsx(
          TimelineEvent,
          {
            event: shipment.timeline[shipment.timeline.length - 2],
            bgColor: statusColor.bgColor,
            outlineColor: statusColor.bgColor
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ jsx(CardFooter, { children: /* @__PURE__ */ jsxs(Dialog, { children: [
      /* @__PURE__ */ jsx(DialogTrigger, { className: "w-full", children: /* @__PURE__ */ jsxs(Button, { className: "w-full", children: [
        "View Details ",
        /* @__PURE__ */ jsx(ChevronRight, {})
      ] }) }),
      /* @__PURE__ */ jsx(DialogContent, { className: "sm:max-w-[640px]", children: /* @__PURE__ */ jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsx(DialogTitle, { children: `Shipment #${shipment.id}` }),
        /* @__PURE__ */ jsx(DialogDescription, { children: /* @__PURE__ */ jsx(ShipmentView, { shipment }) })
      ] }) })
    ] }) })
  ] });
}
function TimelineEvent({ event, bgColor, outlineColor, hasOutline = false }) {
  return /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-x-[15px]", children: [
    /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground w-[30px]", children: event.created_at.split("T")[1].slice(0, 5) }),
    /* @__PURE__ */ jsx("div", { className: `w-[40px] h-[40px] ${bgColor} text-foreground flex items-center justify-center rounded-full ${hasOutline ? `outline-2 ${outlineColor} outline-offset-2` : ""}`, children: statusIcons[event.status] }),
    /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-800", children: event.description })
  ] });
}
function Loading() {
  return /* @__PURE__ */ jsx("div", { className: "flex h-[100vh] items-center justify-center", children: /* @__PURE__ */ jsxs("div", { className: "flex gap-4 items-center", children: [
    /* @__PURE__ */ jsx(RotateCw, { className: "text-muted-foreground animate-spin" }),
    /* @__PURE__ */ jsx("h1", { className: "text-2xl font-bold text-muted-foreground", children: "Loading..." })
  ] }) });
}
const dashboard = UNSAFE_withComponentProps(function DashboardPage() {
  const {
    token,
    user
  } = useContext(AuthContext);
  if (!token) {
    return /* @__PURE__ */ jsx(Navigate, {
      to: "/"
    });
  }
  const {
    isLoading,
    isError,
    data
  } = useQuery({
    queryKey: ["shipments"],
    queryFn: async () => {
      const userApi = user === "seller" ? api.seller : api.partner;
      const {
        data: data2
      } = await userApi.getShipments();
      return data2;
    }
  });
  if (isError) {
    return /* @__PURE__ */ jsx("div", {
      className: "flex h-screen items-center justify-center",
      children: /* @__PURE__ */ jsx("h1", {
        className: "text-2xl font-bold",
        children: "Error loading shipments"
      })
    });
  }
  return /* @__PURE__ */ jsxs(SidebarProvider, {
    style: {
      "--sidebar-width": "19rem"
    },
    children: [/* @__PURE__ */ jsx(AppSidebar, {
      currentRoute: "Dashboard"
    }), /* @__PURE__ */ jsxs(SidebarInset, {
      children: [/* @__PURE__ */ jsxs("header", {
        className: "flex h-16 shrink-0 items-center gap-2 px-4",
        children: [/* @__PURE__ */ jsx(SidebarTrigger, {
          className: "-ml-1"
        }), /* @__PURE__ */ jsx(Separator, {
          orientation: "vertical",
          className: "mr-2 data-[orientation=vertical]:h-4"
        }), /* @__PURE__ */ jsx("h2", {
          children: "Dashboard"
        })]
      }), /* @__PURE__ */ jsx("div", {
        className: "flex flex-1 flex-col gap-4 p-4 pt-0",
        children: isLoading || !data ? /* @__PURE__ */ jsx(Loading, {}) : /* @__PURE__ */ jsxs(Fragment, {
          children: [/* @__PURE__ */ jsxs("div", {
            className: "grid auto-rows-min gap-4 md:grid-cols-4",
            children: [/* @__PURE__ */ jsx(NumberLabel, {
              value: data.length,
              label: "Total Shipments"
            }), /* @__PURE__ */ jsx(NumberLabel, {
              value: getShipmentsCountWithStatus(data, ShipmentStatus.Placed),
              label: "Placed"
            }), /* @__PURE__ */ jsx(NumberLabel, {
              value: getShipmentsCountWithStatus(data, ShipmentStatus.InTransit),
              label: "In Transit"
            }), /* @__PURE__ */ jsx(NumberLabel, {
              value: getShipmentsCountWithStatus(data, ShipmentStatus.Delivered),
              label: "Delivered"
            })]
          }), /* @__PURE__ */ jsx("div", {
            className: "grid auto-rows-min gap-4 md:grid-cols-4",
            children: data.map((shipment) => /* @__PURE__ */ jsx(ShipmentCard, {
              shipment
            }))
          })]
        })
      })]
    })]
  });
});
function NumberLabel({
  value,
  label
}) {
  return /* @__PURE__ */ jsxs("div", {
    className: "flex flex-col gap-2 rounded-xl border border-gray-200 p-4",
    children: [/* @__PURE__ */ jsx("h1", {
      className: "text-4xl font-bold",
      children: value
    }), /* @__PURE__ */ jsx("p", {
      className: "text-gray-500",
      children: label
    })]
  });
}
const route2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: dashboard
}, Symbol.toStringTag, { value: "Module" }));
function Label({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    LabelPrimitive.Root,
    {
      "data-slot": "label",
      className: cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      ),
      ...props
    }
  );
}
const account = UNSAFE_withComponentProps(function AccountPage() {
  const {
    token,
    user,
    logout
  } = useContext(AuthContext);
  if (!token) {
    return /* @__PURE__ */ jsx(Navigate, {
      to: "/"
    });
  }
  const {
    isLoading,
    isError,
    data
  } = useQuery({
    queryKey: ["account"],
    queryFn: async () => {
      const getUserProfile = user === "seller" ? api.seller.getSellerProfile : api.partner.getDeliveryPartnerProfile;
      const {
        data: data2
      } = await getUserProfile();
      return data2;
    }
  });
  if (isError) {
    return /* @__PURE__ */ jsx("div", {
      className: "flex h-screen items-center justify-center",
      children: /* @__PURE__ */ jsx("h1", {
        className: "text-2xl font-bold",
        children: "Error loading account details"
      })
    });
  }
  return /* @__PURE__ */ jsxs(SidebarProvider, {
    style: {
      "--sidebar-width": "19rem"
    },
    children: [/* @__PURE__ */ jsx(AppSidebar, {
      currentRoute: "Account"
    }), /* @__PURE__ */ jsxs(SidebarInset, {
      children: [/* @__PURE__ */ jsxs("header", {
        className: "flex h-16 shrink-0 items-center gap-2 px-4",
        children: [/* @__PURE__ */ jsx(SidebarTrigger, {
          className: "-ml-1"
        }), /* @__PURE__ */ jsx(Separator, {
          orientation: "vertical",
          className: "mr-2 data-[orientation=vertical]:h-4"
        }), /* @__PURE__ */ jsx("h2", {
          children: "Account"
        })]
      }), /* @__PURE__ */ jsx("div", {
        className: "flex flex-1 flex-col gap-4 p-4 pt-0",
        children: isLoading ? /* @__PURE__ */ jsx(Loading, {}) : /* @__PURE__ */ jsxs("div", {
          className: "flex flex-col gap-4 max-w-[400px]",
          children: [/* @__PURE__ */ jsx(Label, {
            htmlFor: "name",
            children: "Name"
          }), /* @__PURE__ */ jsx(Input, {
            id: "name",
            value: data?.name ?? "...",
            readOnly: true
          }), /* @__PURE__ */ jsx(Label, {
            htmlFor: "email",
            children: "Email"
          }), /* @__PURE__ */ jsx(Input, {
            id: "email",
            value: data?.email ?? "...",
            readOnly: true
          }), /* @__PURE__ */ jsx(Button, {
            className: "w-min ml-auto",
            onClick: logout,
            children: "Log Out"
          })]
        })
      })]
    })]
  });
});
const route3 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: account
}, Symbol.toStringTag, { value: "Module" }));
function SubmitButton({ text }) {
  const { pending } = useFormStatus();
  return /* @__PURE__ */ jsx(
    Button,
    {
      type: "submit",
      className: "w-full",
      disabled: pending,
      children: pending ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(RotateCw, { className: "mr-2 h-4 w-4 animate-spin" }),
        /* @__PURE__ */ jsx("span", { children: "Loading..." })
      ] }) : text
    }
  );
}
function SubmitShipmentForm({
  className,
  ...props
}) {
  const queryClient = useQueryClient();
  const shipments = useMutation({
    mutationFn: (shipment) => api.shipment.submitShipment(shipment),
    onSuccess: (response) => {
      toast(`Shipment is submitted successfully (#${response.data.id})`);
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
    },
    onError: (error) => {
      const apiError = error;
      toast.error(
        apiError.status === 406 ? "No delivery parterns are available" : "Failed to submit shipment"
      );
    }
  });
  async function submitShipment2(data) {
    const content = data.get("content")?.toString();
    const weight = data.get("weight")?.toString();
    const destination = data.get("destination")?.toString();
    const clientContactEmail = data.get("client-contact-email")?.toString();
    if (!content || !weight || !destination || !clientContactEmail) {
      return;
    }
    const shipment = {
      content,
      weight: parseFloat(weight),
      destination: parseInt(destination),
      client_contact_email: clientContactEmail,
      client_contact_phone: data.get("client-contact-phone")?.toString()
    };
    shipments.mutate(shipment);
  }
  return /* @__PURE__ */ jsx("form", { ...props, action: submitShipment2, children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
    /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-2", children: /* @__PURE__ */ jsx("h1", { className: "text-xl font-bold", children: "Submit a new shipment" }) }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "content", children: "Contents" }),
        /* @__PURE__ */ jsx(
          Input,
          {
            id: "content",
            name: "content",
            type: "text",
            placeholder: "Shipment contents",
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "weight", children: "Weight" }),
        /* @__PURE__ */ jsx(
          Input,
          {
            id: "weight",
            name: "weight",
            step: 0.1,
            type: "number",
            max: 25,
            placeholder: "Weight in kg"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "destination", children: "Destination" }),
        /* @__PURE__ */ jsx(
          Input,
          {
            id: "destination",
            name: "destination",
            type: "destination",
            placeholder: "11001",
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "client-contact-email", children: "Client Email" }),
        /* @__PURE__ */ jsx(
          Input,
          {
            id: "client-contact-email",
            name: "client-contact-email",
            type: "email",
            placeholder: "m@example.com",
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "client-contact-phone", children: "Client Phone" }),
        /* @__PURE__ */ jsx(
          Input,
          {
            id: "client-contact-phone",
            name: "client-contact-phone",
            type: "phone",
            placeholder: "+1 234 567 890"
          }
        )
      ] }),
      /* @__PURE__ */ jsx(SubmitButton, { text: "Submit" })
    ] })
  ] }) });
}
const submitShipment = UNSAFE_withComponentProps(function SubmitShipmentPage() {
  const {
    token,
    user,
    logout
  } = useContext(AuthContext);
  if (!token) {
    return /* @__PURE__ */ jsx(Navigate, {
      to: "/"
    });
  }
  if (user !== "seller") {
    return /* @__PURE__ */ jsx(Navigate, {
      to: "/dashboard"
    });
  }
  return /* @__PURE__ */ jsxs(SidebarProvider, {
    style: {
      "--sidebar-width": "19rem"
    },
    children: [/* @__PURE__ */ jsx(AppSidebar, {
      currentRoute: "Submit Shipment"
    }), /* @__PURE__ */ jsxs(SidebarInset, {
      children: [/* @__PURE__ */ jsxs("header", {
        className: "flex h-16 shrink-0 items-center gap-2 px-4",
        children: [/* @__PURE__ */ jsx(SidebarTrigger, {
          className: "-ml-1"
        }), /* @__PURE__ */ jsx(Separator, {
          orientation: "vertical",
          className: "mr-2 data-[orientation=vertical]:h-4"
        }), /* @__PURE__ */ jsx("h2", {
          children: "Submit Shipment"
        })]
      }), /* @__PURE__ */ jsx("div", {
        className: "flex flex-1 flex-col gap-4 p-4 pt-0 max-w-[600px]",
        children: /* @__PURE__ */ jsx(SubmitShipmentForm, {})
      })]
    })]
  });
});
const route4 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: submitShipment
}, Symbol.toStringTag, { value: "Module" }));
function Drawer({
  ...props
}) {
  return /* @__PURE__ */ jsx(Drawer$1.Root, { "data-slot": "drawer", ...props });
}
function DrawerPortal({
  ...props
}) {
  return /* @__PURE__ */ jsx(Drawer$1.Portal, { "data-slot": "drawer-portal", ...props });
}
function DrawerOverlay({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    Drawer$1.Overlay,
    {
      "data-slot": "drawer-overlay",
      className: cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      ),
      ...props
    }
  );
}
function DrawerContent({
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsxs(DrawerPortal, { "data-slot": "drawer-portal", children: [
    /* @__PURE__ */ jsx(DrawerOverlay, {}),
    /* @__PURE__ */ jsxs(
      Drawer$1.Content,
      {
        "data-slot": "drawer-content",
        className: cn(
          "group/drawer-content bg-background fixed z-50 flex h-auto flex-col",
          "data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-lg data-[vaul-drawer-direction=top]:border-b",
          "data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-lg data-[vaul-drawer-direction=bottom]:border-t",
          "data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=right]:sm:max-w-sm",
          "data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=left]:sm:max-w-sm",
          className
        ),
        ...props,
        children: [
          /* @__PURE__ */ jsx("div", { className: "bg-muted mx-auto mt-4 hidden h-2 w-[100px] shrink-0 rounded-full group-data-[vaul-drawer-direction=bottom]/drawer-content:block" }),
          children
        ]
      }
    )
  ] });
}
function DrawerHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "drawer-header",
      className: cn("flex flex-col gap-1.5 p-4", className),
      ...props
    }
  );
}
function DrawerTitle({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    Drawer$1.Title,
    {
      "data-slot": "drawer-title",
      className: cn("text-foreground font-semibold", className),
      ...props
    }
  );
}
function InputOTP({
  className,
  containerClassName,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    OTPInput,
    {
      "data-slot": "input-otp",
      containerClassName: cn(
        "flex items-center gap-2 has-disabled:opacity-50",
        containerClassName
      ),
      className: cn("disabled:cursor-not-allowed", className),
      ...props
    }
  );
}
function InputOTPGroup({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "input-otp-group",
      className: cn("flex items-center", className),
      ...props
    }
  );
}
function InputOTPSlot({
  index,
  className,
  ...props
}) {
  const inputOTPContext = React.useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {};
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-slot": "input-otp-slot",
      "data-active": isActive,
      className: cn(
        "data-[active=true]:border-ring data-[active=true]:ring-ring/50 data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40 aria-invalid:border-destructive data-[active=true]:aria-invalid:border-destructive dark:bg-input/30 border-input relative flex h-9 w-9 items-center justify-center border-y border-r text-sm shadow-xs transition-all outline-none first:rounded-l-md first:border-l last:rounded-r-md data-[active=true]:z-10 data-[active=true]:ring-[3px]",
        className
      ),
      ...props,
      children: [
        char,
        hasFakeCaret && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 flex items-center justify-center", children: /* @__PURE__ */ jsx("div", { className: "animate-caret-blink bg-foreground h-4 w-px duration-1000" }) })
      ]
    }
  );
}
function InputOTPSeparator({ ...props }) {
  return /* @__PURE__ */ jsx("div", { "data-slot": "input-otp-separator", role: "separator", ...props, children: /* @__PURE__ */ jsx(MinusIcon, {}) });
}
function Select({
  ...props
}) {
  return /* @__PURE__ */ jsx(SelectPrimitive.Root, { "data-slot": "select", ...props });
}
function SelectValue({
  ...props
}) {
  return /* @__PURE__ */ jsx(SelectPrimitive.Value, { "data-slot": "select-value", ...props });
}
function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    SelectPrimitive.Trigger,
    {
      "data-slot": "select-trigger",
      "data-size": size,
      className: cn(
        "border-input data-[placeholder]:text-muted-foreground [&_svg:not([class*='text-'])]:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 dark:hover:bg-input/50 flex w-fit items-center justify-between gap-2 rounded-md border bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      ),
      ...props,
      children: [
        children,
        /* @__PURE__ */ jsx(SelectPrimitive.Icon, { asChild: true, children: /* @__PURE__ */ jsx(ChevronDownIcon, { className: "size-4 opacity-50" }) })
      ]
    }
  );
}
function SelectContent({
  className,
  children,
  position = "popper",
  ...props
}) {
  return /* @__PURE__ */ jsx(SelectPrimitive.Portal, { children: /* @__PURE__ */ jsxs(
    SelectPrimitive.Content,
    {
      "data-slot": "select-content",
      className: cn(
        "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 relative z-50 max-h-(--radix-select-content-available-height) min-w-[8rem] origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border shadow-md",
        position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
        className
      ),
      position,
      ...props,
      children: [
        /* @__PURE__ */ jsx(SelectScrollUpButton, {}),
        /* @__PURE__ */ jsx(
          SelectPrimitive.Viewport,
          {
            className: cn(
              "p-1",
              position === "popper" && "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)] scroll-my-1"
            ),
            children
          }
        ),
        /* @__PURE__ */ jsx(SelectScrollDownButton, {})
      ]
    }
  ) });
}
function SelectItem({
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    SelectPrimitive.Item,
    {
      "data-slot": "select-item",
      className: cn(
        "focus:bg-accent focus:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsx("span", { className: "absolute right-2 flex size-3.5 items-center justify-center", children: /* @__PURE__ */ jsx(SelectPrimitive.ItemIndicator, { children: /* @__PURE__ */ jsx(CheckIcon, { className: "size-4" }) }) }),
        /* @__PURE__ */ jsx(SelectPrimitive.ItemText, { children })
      ]
    }
  );
}
function SelectScrollUpButton({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SelectPrimitive.ScrollUpButton,
    {
      "data-slot": "select-scroll-up-button",
      className: cn(
        "flex cursor-default items-center justify-center py-1",
        className
      ),
      ...props,
      children: /* @__PURE__ */ jsx(ChevronUpIcon, { className: "size-4" })
    }
  );
}
function SelectScrollDownButton({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SelectPrimitive.ScrollDownButton,
    {
      "data-slot": "select-scroll-down-button",
      className: cn(
        "flex cursor-default items-center justify-center py-1",
        className
      ),
      ...props,
      children: /* @__PURE__ */ jsx(ChevronDownIcon, { className: "size-4" })
    }
  );
}
const statusValues = [
  ShipmentStatus.InTransit,
  ShipmentStatus.OutForDelivery,
  ShipmentStatus.Delivered
];
function UpdateShipmentForm({
  className,
  onScan,
  shipment,
  ...props
}) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState();
  const shipments = useMutation({
    mutationFn: async ({
      id,
      update
    }) => api.shipment.updateShipment({ id }, update),
    onSuccess: () => {
      toast.success("Shipment updated successfully");
      queryClient.invalidateQueries({ queryKey: [shipment.id] });
    },
    onError: () => {
      if (status === "delivered") {
        toast.error("Invalid verification code");
      } else {
        toast.error("Failed to update shipment");
      }
    }
  });
  const updateShipment2 = async (shipment2) => {
    const id = shipment2.get("id").toString();
    const verificationCode = shipment2.get("verification-code")?.toString();
    const location = shipment2.get("location")?.toString();
    const description = shipment2.get("description")?.toString();
    if (!status && !location && !description) {
      toast.warning("Please provide an update");
      return;
    }
    if (status === "delivered" && !verificationCode) {
      toast.warning("Please enter the verification code");
      return;
    }
    shipments.mutate({
      id,
      update: {
        status,
        location: location ? parseInt(location) : null,
        description,
        verification_code: verificationCode
      }
    });
  };
  const latestEvent = shipment?.timeline[shipment?.timeline.length - 1];
  return /* @__PURE__ */ jsx("div", { className: cn("flex flex-col gap-6 p-8 max-w-[640px]", className), ...props, children: /* @__PURE__ */ jsx("form", { action: updateShipment2, children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
    /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-2", children: /* @__PURE__ */ jsx("h1", { className: "text-xl font-bold", children: "Update shipment" }) }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex w-full items-center space-x-2", children: [
        /* @__PURE__ */ jsx(
          Input,
          {
            value: shipment?.id ?? void 0,
            type: "text",
            name: "id",
            required: true,
            placeholder: "Shipment Id"
          }
        ),
        /* @__PURE__ */ jsx(QRScanner, { onScan })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ jsx(Label, { children: "Status" }),
        /* @__PURE__ */ jsxs(Select, { name: "status", value: status, onValueChange: (value) => {
          setStatus(value);
        }, children: [
          /* @__PURE__ */ jsx(SelectTrigger, { className: "w-full", children: /* @__PURE__ */ jsx(
            SelectValue,
            {
              placeholder: shipment ? getLatestStatus(shipment) : "Shipment Status"
            }
          ) }),
          /* @__PURE__ */ jsx(SelectContent, { children: statusValues.map((status2) => /* @__PURE__ */ jsx(SelectItem, { value: status2, children: status2 }, status2)) })
        ] })
      ] }),
      status === "delivered" && /* @__PURE__ */ jsxs("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "verification-code", children: "Verification Code" }),
        /* @__PURE__ */ jsxs(InputOTP, { maxLength: 6, name: "verification-code", children: [
          /* @__PURE__ */ jsxs(InputOTPGroup, { children: [
            /* @__PURE__ */ jsx(InputOTPSlot, { index: 0 }),
            /* @__PURE__ */ jsx(InputOTPSlot, { index: 1 }),
            /* @__PURE__ */ jsx(InputOTPSlot, { index: 2 })
          ] }),
          /* @__PURE__ */ jsx(InputOTPSeparator, {}),
          /* @__PURE__ */ jsxs(InputOTPGroup, { children: [
            /* @__PURE__ */ jsx(InputOTPSlot, { index: 3 }),
            /* @__PURE__ */ jsx(InputOTPSlot, { index: 4 }),
            /* @__PURE__ */ jsx(InputOTPSlot, { index: 5 })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "location", children: "Location" }),
        /* @__PURE__ */ jsx(
          Input,
          {
            id: "location",
            name: "location",
            type: "number",
            placeholder: latestEvent?.location ? latestEvent.location.toString() : "Location"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "description", children: "Description" }),
        /* @__PURE__ */ jsx(
          Input,
          {
            id: "description",
            name: "description",
            type: "text",
            placeholder: latestEvent?.description ? latestEvent.description : "scanned at ..."
          }
        )
      ] }),
      /* @__PURE__ */ jsx(SubmitButton, { text: "Update" })
    ] })
  ] }) }) });
}
function QRScanner({ onScan }) {
  const [open, setOpen] = useState(false);
  return /* @__PURE__ */ jsxs(Drawer, { open, onDrag: () => setOpen(false), children: [
    /* @__PURE__ */ jsx(Button, { variant: "outline", onClick: () => setOpen(true), children: /* @__PURE__ */ jsx(ScanQrCode, {}) }),
    /* @__PURE__ */ jsxs(DrawerContent, { children: [
      /* @__PURE__ */ jsx(DrawerHeader, { children: /* @__PURE__ */ jsx(DrawerTitle, { children: "Scan Shipment Label" }) }),
      open && /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx(
        Scanner,
        {
          onScan: (results) => {
            if (results.length > 0) {
              onScan(results[0].rawValue);
              setOpen(false);
            }
          },
          constraints: { facingMode: "environment" }
        }
      ) })
    ] })
  ] });
}
const updateShipment = UNSAFE_withComponentProps(function UpdateShipmentPage() {
  const {
    token,
    user
  } = useContext(AuthContext);
  if (!token) {
    return /* @__PURE__ */ jsx(Navigate, {
      to: "/"
    });
  }
  if (user !== "partner") {
    return /* @__PURE__ */ jsx(Navigate, {
      to: "/dashboard"
    });
  }
  const [params] = useSearchParams();
  const [id, setId] = useState(params.get("id"));
  const {
    data
  } = useQuery({
    queryKey: [id],
    queryFn: async () => {
      if (!id) return null;
      const response = await api.shipment.getShipment({
        id
      });
      return response.data;
    },
    enabled: !!id
  });
  return /* @__PURE__ */ jsxs(SidebarProvider, {
    style: {
      "--sidebar-width": "19rem"
    },
    children: [/* @__PURE__ */ jsx(AppSidebar, {
      currentRoute: "Update Shipment"
    }), /* @__PURE__ */ jsxs(SidebarInset, {
      children: [/* @__PURE__ */ jsxs("header", {
        className: "flex h-16 shrink-0 items-center gap-2 px-4",
        children: [/* @__PURE__ */ jsx(SidebarTrigger, {
          className: "-ml-1"
        }), /* @__PURE__ */ jsx(Separator, {
          orientation: "vertical",
          className: "mr-2 data-[orientation=vertical]:h-4"
        }), /* @__PURE__ */ jsx("h2", {
          children: "Update Shipment"
        })]
      }), /* @__PURE__ */ jsx("div", {
        className: "flex flex-1 flex-col gap-4 p-4 pt-0 max-w-[600px]",
        children: /* @__PURE__ */ jsx(UpdateShipmentForm, {
          shipment: data,
          onScan: (id2) => setId(id2)
        })
      })]
    })]
  });
});
const route5 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: updateShipment
}, Symbol.toStringTag, { value: "Module" }));
function LoginForm({
  className,
  user,
  ...props
}) {
  const { login: login2 } = useContext(AuthContext);
  function loginUser(data) {
    const email = data.get("email");
    const password = data.get("password");
    if (!email || !password) {
      return;
    }
    login2(user, email.toString(), password.toString());
  }
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-6", className), ...props, children: [
    /* @__PURE__ */ jsx(Card, { className: "overflow-hidden p-0", children: /* @__PURE__ */ jsxs(CardContent, { className: "grid p-0 md:grid-cols-2", children: [
      /* @__PURE__ */ jsx("form", { className: "p-6 md:p-8", action: loginUser, children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center text-center", children: [
          /* @__PURE__ */ jsx("h1", { className: "text-2xl font-bold", children: "Welcome back" }),
          /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-balance", children: "Login to your FastShip account" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
          /* @__PURE__ */ jsx(Label, { htmlFor: "email", children: "Email" }),
          /* @__PURE__ */ jsx(
            Input,
            {
              id: "email",
              type: "email",
              name: "email",
              placeholder: "m@example.com",
              required: true
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center", children: [
            /* @__PURE__ */ jsx(Label, { htmlFor: "password", children: "Password" }),
            /* @__PURE__ */ jsx(
              "a",
              {
                href: `/${user}/forgot-password`,
                className: "ml-auto text-sm underline-offset-2 hover:underline",
                children: "Forgot your password?"
              }
            )
          ] }),
          /* @__PURE__ */ jsx(Input, { id: "password", type: "password", name: "password", required: true })
        ] }),
        /* @__PURE__ */ jsx(Button, { type: "submit", className: "w-full", children: "Login" }),
        /* @__PURE__ */ jsxs("div", { className: "text-center text-sm", children: [
          "Don't have an account?",
          " ",
          /* @__PURE__ */ jsx(Link, { to: `/${user}/signup`, className: "underline underline-offset-4", children: "Sign up" })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("div", { className: "bg-muted relative hidden md:block", children: /* @__PURE__ */ jsx(
        "img",
        {
          src: "/rider.jpeg",
          alt: "Delivery rider on a scooter",
          className: "absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        }
      ) })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4", children: [
      "By clicking continue, you agree to our ",
      /* @__PURE__ */ jsx("a", { href: "#", children: "Terms of Service" }),
      " ",
      "and ",
      /* @__PURE__ */ jsx("a", { href: "#", children: "Privacy Policy" }),
      "."
    ] })
  ] });
}
const login$1 = UNSAFE_withComponentProps(function SellerLoginPage() {
  return /* @__PURE__ */ jsx("div", {
    className: "bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10",
    children: /* @__PURE__ */ jsx("div", {
      className: "w-full max-w-sm md:max-w-3xl",
      children: /* @__PURE__ */ jsx(LoginForm, {
        user: "seller"
      })
    })
  });
});
const route6 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: login$1
}, Symbol.toStringTag, { value: "Module" }));
function registrationErrorMessage(error) {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Could not reach the server. Please check your connection and try again.";
    }
    const responseData = error.response.data;
    if (typeof responseData === "object" && responseData !== null && "detail" in responseData) {
      const { detail } = responseData;
      if (typeof detail === "string") {
        return detail;
      }
      if (Array.isArray(detail)) {
        const messages = detail.flatMap((item) => {
          if (typeof item === "object" && item !== null && "msg" in item && typeof item.msg === "string") {
            return [item.msg];
          }
          return [];
        });
        if (messages.length > 0) {
          return messages.join(". ");
        }
      }
    }
  }
  return "Could not create your account. Please try again.";
}
function parseZipCodes(value) {
  const entries = value.split(",").map((entry2) => entry2.trim());
  if (entries.length === 0 || entries.some((entry2) => !/^\d+$/.test(entry2))) {
    return null;
  }
  const zipCodes = entries.map(Number);
  return zipCodes.every(Number.isSafeInteger) ? zipCodes : null;
}
function SignupForm({
  className,
  user,
  ...props
}) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSeller = user === "seller";
  const accountType = isSeller ? "Seller" : "Delivery Partner";
  async function registerAccount(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get("name")?.toString().trim();
    const email = formData.get("email")?.toString().trim();
    const password = formData.get("password")?.toString();
    if (!name || !email || !password) {
      toast.error("Please complete all required fields.");
      return;
    }
    let submitSignup;
    if (isSeller) {
      const address = formData.get("address")?.toString().trim();
      const zipCodeValue = formData.get("zip_code")?.toString() ?? "";
      const zipCode = Number(zipCodeValue);
      if (!address || !zipCodeValue || !Number.isSafeInteger(zipCode) || zipCode < 0) {
        toast.error("Enter a valid address and ZIP code.");
        return;
      }
      submitSignup = () => api.seller.registerSeller({
        name,
        email,
        password,
        address,
        zip_code: zipCode
      });
    } else {
      const zipCodesValue = formData.get("serviceable_zip_codes")?.toString() ?? "";
      const capacityValue = formData.get("max_handling_capacity")?.toString() ?? "";
      const serviceableZipCodes = parseZipCodes(zipCodesValue);
      const maxHandlingCapacity = Number(capacityValue);
      if (!serviceableZipCodes || serviceableZipCodes.length === 0) {
        toast.error("Enter serviceable ZIP codes separated by commas.");
        return;
      }
      if (!capacityValue || !Number.isSafeInteger(maxHandlingCapacity) || maxHandlingCapacity < 1) {
        toast.error("Enter a valid handling capacity greater than zero.");
        return;
      }
      submitSignup = () => api.partner.registerDeliveryPartner({
        name,
        email,
        password,
        serviceable_zip_codes: serviceableZipCodes,
        max_handling_capacity: maxHandlingCapacity
      });
    }
    setIsSubmitting(true);
    try {
      await submitSignup();
      toast.success("Account created. Check your email to verify it before logging in.");
      navigate(`/${user}/login`);
    } catch (error) {
      toast.error(registrationErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }
  return /* @__PURE__ */ jsx("div", { className: cn("flex flex-col gap-6", className), ...props, children: /* @__PURE__ */ jsx(Card, { className: "overflow-hidden p-0", children: /* @__PURE__ */ jsxs(CardContent, { className: "grid p-0 md:grid-cols-2", children: [
    /* @__PURE__ */ jsx("form", { className: "p-6 md:p-8", onSubmit: registerAccount, children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center text-center", children: [
        /* @__PURE__ */ jsxs("h1", { className: "text-2xl font-bold", children: [
          "Create your ",
          accountType,
          " account"
        ] }),
        /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-balance", children: "Join FastShip to get started" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "signup-name", children: "Full name" }),
        /* @__PURE__ */ jsx(Input, { id: "signup-name", name: "name", autoComplete: "name", required: true })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "signup-email", children: "Email" }),
        /* @__PURE__ */ jsx(
          Input,
          {
            id: "signup-email",
            name: "email",
            type: "email",
            autoComplete: "email",
            placeholder: "m@example.com",
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "signup-password", children: "Password" }),
        /* @__PURE__ */ jsx(
          Input,
          {
            id: "signup-password",
            name: "password",
            type: "password",
            autoComplete: "new-password",
            required: true
          }
        )
      ] }),
      isSeller ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
          /* @__PURE__ */ jsx(Label, { htmlFor: "signup-address", children: "Address" }),
          /* @__PURE__ */ jsx(Input, { id: "signup-address", name: "address", autoComplete: "street-address", required: true })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
          /* @__PURE__ */ jsx(Label, { htmlFor: "signup-zip-code", children: "ZIP code" }),
          /* @__PURE__ */ jsx(
            Input,
            {
              id: "signup-zip-code",
              name: "zip_code",
              type: "number",
              min: "0",
              step: "1",
              inputMode: "numeric",
              autoComplete: "postal-code",
              required: true
            }
          )
        ] })
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
          /* @__PURE__ */ jsx(Label, { htmlFor: "signup-serviceable-zip-codes", children: "Serviceable ZIP codes" }),
          /* @__PURE__ */ jsx(
            Input,
            {
              id: "signup-serviceable-zip-codes",
              name: "serviceable_zip_codes",
              placeholder: "e.g. 11001, 11002",
              inputMode: "numeric",
              required: true
            }
          ),
          /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-sm", children: "Separate codes with commas; each ZIP code must be supported by FastShip." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
          /* @__PURE__ */ jsx(Label, { htmlFor: "signup-max-handling-capacity", children: "Maximum handling capacity" }),
          /* @__PURE__ */ jsx(
            Input,
            {
              id: "signup-max-handling-capacity",
              name: "max_handling_capacity",
              type: "number",
              min: "1",
              step: "1",
              required: true
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsx(Button, { type: "submit", className: "w-full", disabled: isSubmitting, children: isSubmitting ? "Creating account..." : "Sign up" }),
      /* @__PURE__ */ jsxs("div", { className: "text-center text-sm", children: [
        "Already have an account?",
        " ",
        /* @__PURE__ */ jsx(Link, { to: `/${user}/login`, className: "underline underline-offset-4", children: "Log in" })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "bg-muted relative hidden md:block", children: /* @__PURE__ */ jsx(
      "img",
      {
        src: "/rider.jpeg",
        alt: "Delivery rider on a scooter",
        className: "absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
      }
    ) })
  ] }) }) });
}
const signup$1 = UNSAFE_withComponentProps(function SellerSignupPage() {
  return /* @__PURE__ */ jsx("div", {
    className: "bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10",
    children: /* @__PURE__ */ jsx("div", {
      className: "w-full max-w-sm md:max-w-3xl",
      children: /* @__PURE__ */ jsx(SignupForm, {
        user: "seller"
      })
    })
  });
});
const route7 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: signup$1
}, Symbol.toStringTag, { value: "Module" }));
function ForgotPasswordForm({
  className,
  user,
  ...props
}) {
  async function sendResetLink(data) {
    const email = data.get("email")?.toString();
    if (!email) {
      return;
    }
    const userApi = user === "seller" ? api.seller : api.partner;
    await userApi.forgotPassword({ email });
    toast("Reset link sent to your email");
  }
  return /* @__PURE__ */ jsx("div", { className: cn("flex flex-col gap-6", className), ...props, children: /* @__PURE__ */ jsx(Card, { className: "overflow-hidden p-0", children: /* @__PURE__ */ jsxs(CardContent, { className: "grid p-0 md:grid-cols-2", children: [
    /* @__PURE__ */ jsx("form", { className: "p-6 md:p-8", action: sendResetLink, children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center text-center", children: [
        /* @__PURE__ */ jsx("h1", { className: "text-2xl font-bold", children: "Reset Password" }),
        /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-balance", children: "Enter your email address" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "email", children: "Email" }),
        /* @__PURE__ */ jsx(
          Input,
          {
            id: "email",
            type: "email",
            name: "email",
            placeholder: "m@example.com",
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsx(Button, { type: "submit", className: "w-full", children: "Send Reset Link" })
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "bg-muted relative hidden md:block", children: /* @__PURE__ */ jsx(
      "img",
      {
        src: "/rider.jpeg",
        alt: "Image",
        className: "absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
      }
    ) })
  ] }) }) });
}
const forgotPassword = UNSAFE_withComponentProps(function SellerLoginPage2() {
  return /* @__PURE__ */ jsx("div", {
    className: "bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10",
    children: /* @__PURE__ */ jsx("div", {
      className: "w-full max-w-sm md:max-w-3xl",
      children: /* @__PURE__ */ jsx(ForgotPasswordForm, {
        user: "seller"
      })
    })
  });
});
const route8 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: forgotPassword
}, Symbol.toStringTag, { value: "Module" }));
const login = UNSAFE_withComponentProps(function DeliveryPartnerLoginPage() {
  return /* @__PURE__ */ jsx("div", {
    className: "bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10",
    children: /* @__PURE__ */ jsx("div", {
      className: "w-full max-w-sm md:max-w-3xl",
      children: /* @__PURE__ */ jsx(LoginForm, {
        user: "partner"
      })
    })
  });
});
const route9 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: login
}, Symbol.toStringTag, { value: "Module" }));
const signup = UNSAFE_withComponentProps(function DeliveryPartnerSignupPage() {
  return /* @__PURE__ */ jsx("div", {
    className: "bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10",
    children: /* @__PURE__ */ jsx("div", {
      className: "w-full max-w-sm md:max-w-3xl",
      children: /* @__PURE__ */ jsx(SignupForm, {
        user: "partner"
      })
    })
  });
});
const route10 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: signup
}, Symbol.toStringTag, { value: "Module" }));
const serverManifest = { "entry": { "module": "/assets/entry.client-p2cfquts.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/index-1Sumpcof.js"], "css": [] }, "routes": { "root": { "id": "root", "parentId": void 0, "path": "", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": true, "module": "/assets/root-CmHjknvG.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/index-1Sumpcof.js", "/assets/api-CmAcb68R.js", "/assets/AuthContext-B1l1WpUQ.js", "/assets/retryer-DIBCCSVE.js", "/assets/mutation-V0zTD8EN.js", "/assets/query-DaXH-ViT.js"], "css": ["/assets/root-DKXP2XVx.css"], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/home": { "id": "routes/home", "parentId": "root", "path": void 0, "index": true, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/home-Byfnj569.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/button-znTW6K0U.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/dashboard": { "id": "routes/dashboard", "parentId": "root", "path": "/dashboard", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/dashboard-q62iN7PW.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/useQuery-gzlb-BMn.js", "/assets/app-sidebar-9TCBnn9J.js", "/assets/button-znTW6K0U.js", "/assets/card-CmUfPimo.js", "/assets/retryer-DIBCCSVE.js", "/assets/AuthContext-B1l1WpUQ.js", "/assets/loading-C7O4P3wr.js", "/assets/api-CmAcb68R.js", "/assets/query-DaXH-ViT.js", "/assets/index-Deo-F4FN.js", "/assets/index-1Sumpcof.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/account": { "id": "routes/account", "parentId": "root", "path": "/account", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/account--oYXpE58.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/useQuery-gzlb-BMn.js", "/assets/app-sidebar-9TCBnn9J.js", "/assets/button-znTW6K0U.js", "/assets/label-Bnl5jbSe.js", "/assets/loading-C7O4P3wr.js", "/assets/AuthContext-B1l1WpUQ.js", "/assets/api-CmAcb68R.js", "/assets/retryer-DIBCCSVE.js", "/assets/query-DaXH-ViT.js", "/assets/index-Deo-F4FN.js", "/assets/index-1Sumpcof.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/seller/submit-shipment": { "id": "routes/seller/submit-shipment", "parentId": "root", "path": "/submit-shipment", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/submit-shipment-BdaZIJYB.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/app-sidebar-9TCBnn9J.js", "/assets/label-Bnl5jbSe.js", "/assets/api-CmAcb68R.js", "/assets/submit-button-CYM-AcNE.js", "/assets/retryer-DIBCCSVE.js", "/assets/AuthContext-B1l1WpUQ.js", "/assets/index-Deo-F4FN.js", "/assets/index-1Sumpcof.js", "/assets/button-znTW6K0U.js", "/assets/mutation-V0zTD8EN.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/partner/update-shipment": { "id": "routes/partner/update-shipment", "parentId": "root", "path": "/update-shipment", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/update-shipment-D8KIUKqh.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/useQuery-gzlb-BMn.js", "/assets/app-sidebar-9TCBnn9J.js", "/assets/retryer-DIBCCSVE.js", "/assets/submit-button-CYM-AcNE.js", "/assets/api-CmAcb68R.js", "/assets/button-znTW6K0U.js", "/assets/label-Bnl5jbSe.js", "/assets/index-1Sumpcof.js", "/assets/index-Deo-F4FN.js", "/assets/AuthContext-B1l1WpUQ.js", "/assets/query-DaXH-ViT.js", "/assets/mutation-V0zTD8EN.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/seller/login": { "id": "routes/seller/login", "parentId": "root", "path": "/seller/login", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/login-CdsP0Qkd.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/login-form-BDfqApK6.js", "/assets/button-znTW6K0U.js", "/assets/card-CmUfPimo.js", "/assets/label-Bnl5jbSe.js", "/assets/index-Deo-F4FN.js", "/assets/index-1Sumpcof.js", "/assets/AuthContext-B1l1WpUQ.js", "/assets/api-CmAcb68R.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/seller/signup": { "id": "routes/seller/signup", "parentId": "root", "path": "/seller/signup", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/signup-Dj-d6Jcx.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/signup-form-Cuoi1DoW.js", "/assets/api-CmAcb68R.js", "/assets/index-1Sumpcof.js", "/assets/button-znTW6K0U.js", "/assets/card-CmUfPimo.js", "/assets/label-Bnl5jbSe.js", "/assets/index-Deo-F4FN.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/seller/forgot-password": { "id": "routes/seller/forgot-password", "parentId": "root", "path": "/seller/forgot-password", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/forgot-password-Dxi_ILIH.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/button-znTW6K0U.js", "/assets/card-CmUfPimo.js", "/assets/label-Bnl5jbSe.js", "/assets/AuthContext-B1l1WpUQ.js", "/assets/api-CmAcb68R.js", "/assets/index-Deo-F4FN.js", "/assets/index-1Sumpcof.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/partner/login": { "id": "routes/partner/login", "parentId": "root", "path": "/partner/login", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/login-CDehQEKf.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/login-form-BDfqApK6.js", "/assets/button-znTW6K0U.js", "/assets/card-CmUfPimo.js", "/assets/label-Bnl5jbSe.js", "/assets/index-Deo-F4FN.js", "/assets/index-1Sumpcof.js", "/assets/AuthContext-B1l1WpUQ.js", "/assets/api-CmAcb68R.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/partner/signup": { "id": "routes/partner/signup", "parentId": "root", "path": "/partner/signup", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/signup-BJ-ZkMNV.js", "imports": ["/assets/chunk-Z7SQORRT-BVWyJ_y1.js", "/assets/signup-form-Cuoi1DoW.js", "/assets/api-CmAcb68R.js", "/assets/index-1Sumpcof.js", "/assets/button-znTW6K0U.js", "/assets/card-CmUfPimo.js", "/assets/label-Bnl5jbSe.js", "/assets/index-Deo-F4FN.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 } }, "url": "/assets/manifest-1f3b36e0.js", "version": "1f3b36e0", "sri": void 0 };
const assetsBuildDirectory = "build\\client";
const basename = "/";
const future = { "unstable_optimizeDeps": false, "v8_passThroughRequests": false, "v8_trailingSlashAwareDataRequests": false, "unstable_previewServerPrerendering": false, "v8_middleware": false, "v8_splitRouteModules": false, "v8_viteEnvironmentApi": false };
const ssr = true;
const isSpaMode = false;
const prerender = [];
const routeDiscovery = { "mode": "lazy", "manifestPath": "/__manifest" };
const publicPath = "/";
const entry = { module: entryServer };
const routes = {
  "root": {
    id: "root",
    parentId: void 0,
    path: "",
    index: void 0,
    caseSensitive: void 0,
    module: route0
  },
  "routes/home": {
    id: "routes/home",
    parentId: "root",
    path: void 0,
    index: true,
    caseSensitive: void 0,
    module: route1
  },
  "routes/dashboard": {
    id: "routes/dashboard",
    parentId: "root",
    path: "/dashboard",
    index: void 0,
    caseSensitive: void 0,
    module: route2
  },
  "routes/account": {
    id: "routes/account",
    parentId: "root",
    path: "/account",
    index: void 0,
    caseSensitive: void 0,
    module: route3
  },
  "routes/seller/submit-shipment": {
    id: "routes/seller/submit-shipment",
    parentId: "root",
    path: "/submit-shipment",
    index: void 0,
    caseSensitive: void 0,
    module: route4
  },
  "routes/partner/update-shipment": {
    id: "routes/partner/update-shipment",
    parentId: "root",
    path: "/update-shipment",
    index: void 0,
    caseSensitive: void 0,
    module: route5
  },
  "routes/seller/login": {
    id: "routes/seller/login",
    parentId: "root",
    path: "/seller/login",
    index: void 0,
    caseSensitive: void 0,
    module: route6
  },
  "routes/seller/signup": {
    id: "routes/seller/signup",
    parentId: "root",
    path: "/seller/signup",
    index: void 0,
    caseSensitive: void 0,
    module: route7
  },
  "routes/seller/forgot-password": {
    id: "routes/seller/forgot-password",
    parentId: "root",
    path: "/seller/forgot-password",
    index: void 0,
    caseSensitive: void 0,
    module: route8
  },
  "routes/partner/login": {
    id: "routes/partner/login",
    parentId: "root",
    path: "/partner/login",
    index: void 0,
    caseSensitive: void 0,
    module: route9
  },
  "routes/partner/signup": {
    id: "routes/partner/signup",
    parentId: "root",
    path: "/partner/signup",
    index: void 0,
    caseSensitive: void 0,
    module: route10
  }
};
const allowedActionOrigins = false;
export {
  allowedActionOrigins,
  serverManifest as assets,
  assetsBuildDirectory,
  basename,
  entry,
  future,
  isSpaMode,
  prerender,
  publicPath,
  routeDiscovery,
  routes,
  ssr
};
