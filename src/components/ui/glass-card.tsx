import { cn } from "@/lib/utils"
import { motion, HTMLMotionProps } from "framer-motion"

interface GlassCardProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode
    className?: string
    hoverEffect?: boolean
}

export function GlassCard({ children, className, hoverEffect = true, ...props }: GlassCardProps) {
    return (
        <motion.div
            className={cn(
                "relative overflow-hidden rounded-xl",
                "bg-white/[0.03] backdrop-blur-xl",
                "border border-white/[0.08]",
                "shadow-[0_8px_32px_rgba(0,0,0,0.4)]",
                hoverEffect && "transition-all duration-500 hover:bg-white/[0.06] hover:border-white/[0.15] hover:shadow-[0_8px_32px_rgba(0,0,0,0.6)]",
                className
            )}
            {...props}
        >
            {children}
        </motion.div>
    )
}
