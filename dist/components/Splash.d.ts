import { type ReactNode } from "react";
export interface SplashError {
    /** What went wrong, in the app's words. */
    text: string;
    /** The technical reason (an error message), shown small. */
    detail?: string;
    retryLabel: string;
    onRetry: () => void;
}
export interface SplashProps {
    /** The app's name: the splash's accessible name. */
    name: string;
    /** The app's mark for the light and the dark theme (image addresses). */
    mark: {
        light: string;
        dark: string;
    };
    /** The current stage, in words ("Hesap doğrulanıyor"). */
    label: string;
    /** Where the bar starts in this stage and how far it may creep (percent, 0–100). */
    range: readonly [number, number];
    /** The app is on screen: the bar fills, the splash fades out and then renders nothing. */
    done?: boolean;
    /** The app cannot start. */
    error?: SplashError | null;
    /** Said after `slowAfter` ms without `done`, with a reload button. */
    slow: {
        text: string;
        reloadLabel: string;
    };
    /** Said while the browser is offline. */
    offline: string;
    /** Milliseconds before the wait counts as long (12 s). */
    slowAfter?: number;
    /** Under everything, small: "genarch.io · 0.2.0". */
    foot?: ReactNode;
    /** Called once the splash has faded out. */
    onGone?: () => void;
}
export declare function Splash(p: SplashProps): import("react").JSX.Element | null;
