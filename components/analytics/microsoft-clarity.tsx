"use client";

import { useEffect } from "react";
import clarity from "@microsoft/clarity";

export const MicrosoftClarity = () => {
    useEffect(() => {
        const clarityId = process.env.NEXT_PUBLIC_MICROSOFT_CLARITY_ID;
        if (clarityId && typeof window !== "undefined") {
            clarity.init(clarityId);
        }
    }, []);

    return null;
};
