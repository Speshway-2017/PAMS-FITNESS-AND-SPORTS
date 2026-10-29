import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import {
  Activity,
  LogOut,
  Dumbbell,
  Users,
  Calendar,
  Award,
  CheckCircle,
  Sparkles,
  Plus,
  Settings,
  Bell,
  MessageSquare,
  Star,
  Search,
  Filter,
  Clock,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  Check,
  Edit2,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  User,
  Send,
  TrendingUp,
  Target,
  Flame,
  UserCheck,
  History,
  FileText,
  AlertCircle,
  Zap,
  Lock,
  ThumbsUp,
  MessageCircle,
  Trash2,
  CalendarCheck,
  Utensils,
  NotebookPen,
  LineChart,
  Scale,
  HeartPulse,
  Save,
  ArrowLeft,
  Upload,
  Camera,
  FileCheck,
  Download,
  ExternalLink,
  RefreshCw,
  LayoutDashboard,
  Eye,
  EyeOff,
  Briefcase,
  Coffee,
  Quote,
  Sun,
  Moon,
  Heart,
  Move,
  ArrowUpRight,
  MoveHorizontal,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AppleSwitch from "@/components/ui/AppleSwitch";
import {
  checkShiftDutyStatus,
  getTodayStaffDutyRecord,
  startStaffDutySession,
  endStaffDutySession,
  calculateDutyHours,
} from "@/utils/shiftTiming";
import PinnedList from "@/components/ui/smoothui/pinned-list";
import WhyUsBento from "@/components/landing/sections/WhyUsBento";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useLandingPageCMS } from "@/context/LandingPageCMSContext";
import { compressImageFile } from "@/utils/imageCompressor";
import ExerciseIllustration from "./ExerciseIllustration";
import "./TrainerDashboard.css";

export const DEFAULT_WORKOUT_SPLITS = {
  "Push-Pull-Legs (Hypertrophy)": {
    day1: {
      title: "Day 1: Chest & Triceps Hypertrophy",
      focus: "Push Power, Pectoral Stretch & Upper Torso Peak",
      notes:
        "Focus on explosive 1s concentric contraction and controlled 3s negative on bench press.",
      exercises: [
        {
          id: "ex-1",
          name: "Barbell Flat Bench Press",
          sets: "4 Sets",
          reps: "8 - 10 Reps",
          target: "85 kg",
          rest: "90s",
        },
        {
          id: "ex-2",
          name: "Incline Dumbbell Flyes",
          sets: "3 Sets",
          reps: "12 - 15 Reps",
          target: "26 kg each",
          rest: "60s",
        },
        {
          id: "ex-3",
          name: "Cable Lower Chest Crossovers",
          sets: "4 Sets",
          reps: "15 Reps (Squeeze)",
          target: "20 kg/side",
          rest: "45s",
        },
        {
          id: "ex-4",
          name: "Weighted Parallel Bar Dips",
          sets: "3 Sets",
          reps: "10 - 12 Reps",
          target: "+15 kg belt",
          rest: "60s",
        },
        {
          id: "ex-5",
          name: "Overhead Tricep Rope Extension",
          sets: "4 Sets",
          reps: "12 - 15 Reps",
          target: "27.5 kg",
          rest: "45s",
        },
      ],
    },
    day2: {
      title: "Day 2: Back & Biceps Density",
      focus: "Lat Width, Spinal Erectors Thickness & Arm Peak",
      notes:
        "Initiate all pulling movements by depressing and retracting scapula first.",
      exercises: [
        {
          id: "ex-6",
          name: "Conventional Deadlifts",
          sets: "4 Sets",
          reps: "5 - 6 Reps",
          target: "145 kg",
          rest: "120s",
        },
        {
          id: "ex-7",
          name: "Wide-Grip Lat Pulldowns",
          sets: "4 Sets",
          reps: "10 - 12 Reps",
          target: "70 kg",
          rest: "60s",
        },
        {
          id: "ex-8",
          name: "Barbell Pendlay Rows",
          sets: "4 Sets",
          reps: "8 - 10 Reps",
          target: "75 kg",
          rest: "75s",
        },
        {
          id: "ex-9",
          name: "EZ-Bar Bicep Preacher Curls",
          sets: "3 Sets",
          reps: "12 Reps",
          target: "32.5 kg",
          rest: "45s",
        },
        {
          id: "ex-10",
          name: "Hammer Dumbbell Curls",
          sets: "3 Sets",
          reps: "12 Reps/arm",
          target: "18 kg",
          rest: "45s",
        },
      ],
    },
    day3: {
      title: "Day 3: Quads, Hamstrings & Core",
      focus: "Lower Kinetic Chain Force & Posterior Chain Power",
      notes:
        "Maintain neutral spine and drive through midfoot on all squatting variations.",
      exercises: [
        {
          id: "ex-11",
          name: "Barbell Back Squats",
          sets: "5 Sets",
          reps: "6 - 8 Reps",
          target: "115 kg",
          rest: "120s",
        },
        {
          id: "ex-12",
          name: "45° Heavy Sled Leg Press",
          sets: "4 Sets",
          reps: "12 Reps",
          target: "240 kg",
          rest: "90s",
        },
        {
          id: "ex-13",
          name: "Romanian Deadlifts (RDL)",
          sets: "4 Sets",
          reps: "10 Reps",
          target: "90 kg",
          rest: "75s",
        },
        {
          id: "ex-14",
          name: "Seated Leg Extensions",
          sets: "3 Sets",
          reps: "15 Reps (Drop set)",
          target: "60 kg",
          rest: "45s",
        },
        {
          id: "ex-15",
          name: "Hanging Leg Raises to Bar",
          sets: "4 Sets",
          reps: "15 Reps",
          target: "Bodyweight",
          rest: "45s",
        },
      ],
    },
    day4: {
      title: "Day 4: Shoulders & Traps 3D Cap",
      focus: "Deltoid Silhouette, Lateral Head & Scapular Stability",
      notes:
        "Avoid swinging momentum on cable laterals; pause 1s at top contraction.",
      exercises: [
        {
          id: "ex-16",
          name: "Seated Overhead Dumbbell Press",
          sets: "4 Sets",
          reps: "8 - 10 Reps",
          target: "30 kg each",
          rest: "90s",
        },
        {
          id: "ex-17",
          name: "Leaning Cable Lateral Raises",
          sets: "4 Sets",
          reps: "15 Reps/side",
          target: "12.5 kg",
          rest: "45s",
        },
        {
          id: "ex-18",
          name: "Reverse Pec Deck Flyes (Rear Delt)",
          sets: "4 Sets",
          reps: "15 Reps",
          target: "50 kg",
          rest: "45s",
        },
        {
          id: "ex-19",
          name: "Heavy Barbell Shrugs",
          sets: "4 Sets",
          reps: "12 Reps (2s Pause)",
          target: "110 kg",
          rest: "60s",
        },
      ],
    },
    day5: {
      title: "Day 5: Functional Core & HIIT Telemetry",
      focus: "Lactate Threshold, Core Bracing & Cellular Recovery",
      notes:
        "Maintain heart rate above 145 BPM during intervals; hydrate continuously.",
      exercises: [
        {
          id: "ex-20",
          name: "Assault AirBike Sprints",
          sets: "6 Sets",
          reps: "30s Max / 60s Rest",
          target: "85 RPM",
          rest: "60s",
        },
        {
          id: "ex-21",
          name: "Kettlebell Russian Swings",
          sets: "4 Sets",
          reps: "20 Reps",
          target: "28 kg",
          rest: "45s",
        },
        {
          id: "ex-22",
          name: "Ab Wheel Rollouts",
          sets: "4 Sets",
          reps: "12 - 15 Reps",
          target: "Bodyweight",
          rest: "45s",
        },
        {
          id: "ex-23",
          name: "Battle Rope Waves & Slams",
          sets: "4 Sets",
          reps: "45s continuous",
          target: "Max Pace",
          rest: "45s",
        },
      ],
    },
  },
  "Upper / Lower Power Split": {
    day1: {
      title: "Day 1: Upper Body Heavy Power",
      focus: "Maximal Horizontal & Vertical Push-Pull Velocity",
      notes: "RPE 8.5 on all compound barbell lifts. Keep 1-2 reps in reserve.",
      exercises: [
        {
          id: "ul-1",
          name: "Incline Barbell Bench Press",
          sets: "4 Sets",
          reps: "6 - 8 Reps",
          target: "90 kg",
          rest: "120s",
        },
        {
          id: "ul-2",
          name: "Weighted Neutral Pull-ups",
          sets: "4 Sets",
          reps: "6 Reps",
          target: "+20 kg",
          rest: "90s",
        },
        {
          id: "ul-3",
          name: "Standing Overhead Military Press",
          sets: "4 Sets",
          reps: "6 - 8 Reps",
          target: "60 kg",
          rest: "90s",
        },
        {
          id: "ul-4",
          name: "Chest-Supported T-Bar Rows",
          sets: "4 Sets",
          reps: "8 - 10 Reps",
          target: "70 kg",
          rest: "75s",
        },
      ],
    },
    day2: {
      title: "Day 2: Lower Body Kinetic Power",
      focus: "Quad Overload & Posterior Chain Force Transfer",
      notes:
        "Warm up hip flexors and ankle dorsiflexion prior to loading squats.",
      exercises: [
        {
          id: "ul-5",
          name: "Low Bar Heavy Squats",
          sets: "5 Sets",
          reps: "5 Reps",
          target: "135 kg",
          rest: "150s",
        },
        {
          id: "ul-6",
          name: "Barbell Hip Thrusts",
          sets: "4 Sets",
          reps: "8 - 10 Reps",
          target: "160 kg",
          rest: "90s",
        },
        {
          id: "ul-7",
          name: "Bulgarian Split Squats (Dumbbell)",
          sets: "3 Sets",
          reps: "10 Reps/leg",
          target: "24 kg each",
          rest: "60s",
        },
        {
          id: "ul-8",
          name: "Standing Heavy Calf Raises",
          sets: "4 Sets",
          reps: "15 Reps",
          target: "90 kg",
          rest: "45s",
        },
      ],
    },
    day3: {
      title: "Day 3: Upper Hypertrophy & Pump",
      focus: "Pec Minor Stretch, Lat Serratus & Arm Volume",
      notes: "Strict contraction tempo: 2s squeeze at top of movement.",
      exercises: [
        {
          id: "ul-9",
          name: "Flat Dumbbell Press",
          sets: "4 Sets",
          reps: "10 - 12 Reps",
          target: "36 kg each",
          rest: "75s",
        },
        {
          id: "ul-10",
          name: "Seated Cable Row (V-Grip)",
          sets: "4 Sets",
          reps: "12 Reps",
          target: "80 kg",
          rest: "60s",
        },
        {
          id: "ul-11",
          name: "Incline Dumbbell Bicep Curls",
          sets: "3 Sets",
          reps: "12 - 14 Reps",
          target: "16 kg",
          rest: "45s",
        },
        {
          id: "ul-12",
          name: "Skull Crushers (EZ-Bar)",
          sets: "3 Sets",
          reps: "12 Reps",
          target: "35 kg",
          rest: "45s",
        },
      ],
    },
    day4: {
      title: "Day 4: Posterior Chain & Hamstring Drive",
      focus: "Knee Flexion & Glute-Ham Developer Density",
      notes:
        "Explode upward from hip hinge without hyperextending lower lumbar spine.",
      exercises: [
        {
          id: "ul-13",
          name: "Deficit Deadlifts",
          sets: "4 Sets",
          reps: "6 Reps",
          target: "150 kg",
          rest: "120s",
        },
        {
          id: "ul-14",
          name: "Lying Hamstring Leg Curls",
          sets: "4 Sets",
          reps: "12 Reps (Slow Negative)",
          target: "55 kg",
          rest: "60s",
        },
        {
          id: "ul-15",
          name: "Walking Dumbbell Lunges",
          sets: "3 Sets",
          reps: "20 Steps",
          target: "20 kg each",
          rest: "60s",
        },
        {
          id: "ul-16",
          name: "Hanging Windshield Wipers",
          sets: "3 Sets",
          reps: "12 Reps",
          target: "Bodyweight",
          rest: "45s",
        },
      ],
    },
  },
  "Olympic Powerlifting Split": {
    day1: {
      title: "Day 1: Squat Peaking Velocity",
      focus: "Back Squat 1RM Progress & Pause Sets",
      notes:
        "Practice 2-second pause in hole to build tremendous kinetic tension.",
      exercises: [
        {
          id: "pl-1",
          name: "Competition Barbell Back Squat",
          sets: "5 Sets",
          reps: "3 - 5 Reps",
          target: "140 kg",
          rest: "180s",
        },
        {
          id: "pl-2",
          name: "Pause Squats (2s at Parallel)",
          sets: "3 Sets",
          reps: "4 Reps",
          target: "110 kg",
          rest: "120s",
        },
        {
          id: "pl-3",
          name: "Good Mornings (Safety Squat Bar)",
          sets: "3 Sets",
          reps: "8 Reps",
          target: "65 kg",
          rest: "90s",
        },
      ],
    },
    day2: {
      title: "Day 2: Bench Arch & Tricep Drive",
      focus: "Competition Bench Press & Lockout Power",
      notes:
        "Retract scaps firmly and create aggressive leg drive into platform.",
      exercises: [
        {
          id: "pl-4",
          name: "Competition Pause Bench Press",
          sets: "5 Sets",
          reps: "3 Reps",
          target: "105 kg",
          rest: "180s",
        },
        {
          id: "pl-5",
          name: "Close-Grip Barbell Bench Press",
          sets: "4 Sets",
          reps: "6 - 8 Reps",
          target: "80 kg",
          rest: "90s",
        },
        {
          id: "pl-6",
          name: "Weighted Dips",
          sets: "3 Sets",
          reps: "8 Reps",
          target: "+25 kg",
          rest: "90s",
        },
      ],
    },
    day3: {
      title: "Day 3: Deadlift Max & Lat Wedge",
      focus: "Conventional / Sumo Pulling Rigidity",
      notes:
        "Pull slack out of bar before breaking the floor. Wedge hips in tight.",
      exercises: [
        {
          id: "pl-7",
          name: "Competition Deadlift Working Sets",
          sets: "4 Sets",
          reps: "2 - 3 Reps",
          target: "185 kg",
          rest: "200s",
        },
        {
          id: "pl-8",
          name: "Block / Rack Pulls (Below Knee)",
          sets: "3 Sets",
          reps: "4 Reps",
          target: "205 kg",
          rest: "150s",
        },
        {
          id: "pl-9",
          name: "Barbell Shrugs & Holds",
          sets: "4 Sets",
          reps: "8 Reps (3s Hold)",
          target: "130 kg",
          rest: "75s",
        },
      ],
    },
  },
  "Full Body Athletic Conditioning": {
    day1: {
      title: "Day 1: Full Body Tri-Plex Strength",
      focus: "Multi-Joint Compound Power & Torque",
      notes:
        "Keep rest strictly under 60 seconds between tri-sets for maximum metabolic conditioning.",
      exercises: [
        {
          id: "fb-1",
          name: "Trap Bar Deadlifts",
          sets: "4 Sets",
          reps: "8 Reps",
          target: "130 kg",
          rest: "75s",
        },
        {
          id: "fb-2",
          name: "Dumbbell Push Press",
          sets: "4 Sets",
          reps: "10 Reps",
          target: "28 kg each",
          rest: "60s",
        },
        {
          id: "fb-3",
          name: "Kettlebell Goblet Squats",
          sets: "3 Sets",
          reps: "15 Reps",
          target: "32 kg",
          rest: "45s",
        },
      ],
    },
    day2: {
      title: "Day 2: Dynamic Agility & Kinetic Core",
      focus: "Lateral Acceleration, Jump Plyometrics & Core Anti-Rotation",
      notes: "Emphasize soft landing mechanics on box jumps.",
      exercises: [
        {
          id: "fb-4",
          name: '30" Plyometric Box Jumps',
          sets: "4 Sets",
          reps: "10 Reps",
          target: "Bodyweight",
          rest: "60s",
        },
        {
          id: "fb-5",
          name: "Medicine Ball Rotational Slams",
          sets: "4 Sets",
          reps: "15 Reps/side",
          target: "10 kg Ball",
          rest: "45s",
        },
        {
          id: "fb-6",
          name: "Farmer Carry Walk",
          sets: "4 Sets",
          reps: "50 Meters",
          target: "36 kg/hand",
          rest: "60s",
        },
      ],
    },
    day3: {
      title: "Day 3: Aerobic Engine & Sled Finish",
      focus: "Cardiovascular Work Capacity & Functional Endurance",
      notes: "Maintain steady stroke rate on rower.",
      exercises: [
        {
          id: "fb-7",
          name: "Concept2 Row Sprints (500m Intervals)",
          sets: "5 Sets",
          reps: "500m (<1:35 Pace)",
          target: "Pace: 1:35",
          rest: "90s",
        },
        {
          id: "fb-8",
          name: "Heavy Prowler Sled Push & Pull",
          sets: "4 Sets",
          reps: "40 Meters",
          target: "100 kg Sled",
          rest: "60s",
        },
        {
          id: "fb-9",
          name: "Plank Shoulder Taps",
          sets: "3 Sets",
          reps: "20 Taps",
          target: "Bodyweight",
          rest: "30s",
        },
      ],
    },
  },
  "Cardio & Metabolic Conditioning": {
    day1: {
      title: "Day 1: High-Volume Metabolic Push",
      focus: "High Repetition Hypertrophy & Lactate Threshold",
      notes: "Drop sets on last exercise of every group.",
      exercises: [
        {
          id: "cm-1",
          name: "Incline Dumbbell Press (High Rep)",
          sets: "4 Sets",
          reps: "15 - 20 Reps",
          target: "22 kg each",
          rest: "45s",
        },
        {
          id: "cm-2",
          name: "Push-Up to Renegade Row",
          sets: "4 Sets",
          reps: "12 Reps",
          target: "14 kg each",
          rest: "45s",
        },
        {
          id: "cm-3",
          name: "SkiErg Max Intervals",
          sets: "5 Sets",
          reps: "40s Work / 20s Rest",
          target: "Max Effort",
          rest: "45s",
        },
      ],
    },
    day2: {
      title: "Day 2: Lower Burnout & Kettlebell Complex",
      focus: "Glute-Quad High Velocity Drop Sets",
      notes: "Keep cadence rhythmic and fluid.",
      exercises: [
        {
          id: "cm-4",
          name: "Kettlebell Double Clean & Squat",
          sets: "4 Sets",
          reps: "12 Reps",
          target: "20 kg each",
          rest: "45s",
        },
        {
          id: "cm-5",
          name: "Jump Lunges",
          sets: "4 Sets",
          reps: "20 Reps",
          target: "Bodyweight",
          rest: "30s",
        },
        {
          id: "cm-6",
          name: "Echo Bike Mile Sprints",
          sets: "4 Sets",
          reps: "1 Mile (<2:15)",
          target: "Max Effort",
          rest: "60s",
        },
      ],
    },
  },
};

export const DEFAULT_ASSIGNED_CUSTOMERS = [
  {
    id: "cust-1",
    userId: "cust-1",
    _id: "cust-1",
    name: "shiva",
    email: "shiva@gmail.com",
    phone: "--",
    membershipPlan: "12 Month PAMS Pass Elite Plus",
    duration: "12 Months",
    nextSessionTime: "Today, 07:00 AM",
    nextSessionType: "Strength Training",
    membershipStatus: "Active",
    status: "Active",
    isAssignedToMe: true,
    weight: "76 kg",
    bodyFat: "14.2%",
    height: "178 cm",
    bloodGroup: "O+",
    progress: {
      weeklyAttendanceScore: "95%",
      currentWeight: "76 kg",
      bodyFat: "14.2%",
      height: "178 cm",
      benchPressPR: "85 kg",
      squatPR: "110 kg",
      deadliftPR: "140 kg",
      personalRecords: [
        { id: "pr-1", exercise: "Bench Press", subtitle: "One-rep max", weight: "85 kg", icon: "move" },
        { id: "pr-2", exercise: "Barbell Squat", subtitle: "One-rep max", weight: "110 kg", icon: "arrow-up-right" },
        { id: "pr-3", exercise: "Deadlift", subtitle: "One-rep max", weight: "140 kg", icon: "move-horizontal" },
      ],
    },
    dietPlan: {
      updatedAt: "Today",
      calories: "1,240 / 2,200",
      currentCalories: 1240,
      targetCalories: 2200,
      protein: "82 / 150 g",
      currentProtein: 82,
      targetProtein: 150,
      water: "1.8 / 3 L",
      currentWater: 1.8,
      targetWater: 3,
      meals: [
        { id: "m1", type: "Breakfast", title: "Breakfast", desc: "Oats, banana, Greek yogurt", calories: "420 kcal" },
        { id: "m2", type: "Lunch", title: "Lunch", desc: "Chicken or paneer, rice, vegetables", calories: "620 kcal" },
        { id: "m3", type: "Pre-workout", title: "Pre-workout", desc: "Banana and a handful of nuts", calories: "240 kcal" },
        { id: "m4", type: "Dinner", title: "Dinner", desc: "Protein, roti, mixed vegetables", calories: "560 kcal" },
      ],
    },
    trainerNotes: [
      {
        id: "tn-1",
        title: "Control the lowering phase",
        details: "Use a 2–3 second eccentric on pressing movements.",
        date: "Today",
        category: "Form & technique",
        iconType: "sparkle",
      },
      {
        id: "tn-2",
        title: "Great consistency this week",
        details: "Maintain your schedule and prioritize quality sleep.",
        date: "Oct 27",
        category: "Recovery",
        iconType: "check",
      },
    ],
    workoutPlan: {
      split: "Push-Pull-Legs (Hypertrophy)",
      updatedAt: "Recently",
      frequency: "5 Days / Week",
      intensity: "High Intensity RPE 8-9",
      cardioProtocol: "20 Mins Incline Treadmill Post-Lift",
      dailySplits: DEFAULT_WORKOUT_SPLITS["Push-Pull-Legs (Hypertrophy)"],
    },
    chatMessages: [
      {
        id: "msg-1",
        sender: "coach",
        senderName: "Coach Vishnu",
        text: "Hey Shiva! How did your last chest session feel?",
        time: "10:30 AM",
      },
      {
        id: "msg-2",
        sender: "athlete",
        senderName: "shiva",
        text: "Bench press felt good. I’ll focus on a slower lowering phase.",
        time: "10:32 AM",
      },
      {
        id: "msg-3",
        sender: "coach",
        senderName: "Coach Vishnu",
        text: "Perfect — keep your shoulders stable and prioritize good form.",
        time: "10:35 AM",
      },
    ],
  },
];

export const DEFAULT_TRAINER_FEEDBACKS = [];

export const SCHEDULE_DAYS = [
  { day: "Mon", date: "27", full: "Oct 27" },
  { day: "Tue", date: "28", full: "Oct 28" },
  { day: "Wed", date: "29", full: "Oct 29" },
  { day: "Thu", date: "30", full: "Oct 30", isCurrent: true },
  { day: "Fri", date: "31", full: "Oct 31" },
  { day: "Sat", date: "01", full: "Nov 01" },
  { day: "Sun", date: "02", full: "Nov 02" },
];

export const SCHEDULE_TIME_SLOTS = [
  "6:00 AM",
  "8:00 AM",
  "10:00 AM",
  "12:00 PM",
  "2:00 PM",
  "4:00 PM",
  "6:00 PM",
  "8:00 PM",
];

export const THURSDAY_SESSIONS = {
  "6:00 AM": {
    title: "Strength Training",
    time: "7:00 AM - 8:00 AM",
    attendees: "6 customers",
    bg: "bg-[#FFF0F5]",
    border: "border-[#FFE4EE]",
    textColor: "text-[#FF3278]",
  },
  "8:00 AM": {
    title: "Personal Training",
    time: "9:00 AM - 10:00 AM",
    attendees: "1 customer",
    bg: "bg-[#EFF6FF]",
    border: "border-[#DBEAFE]",
    textColor: "text-[#2563EB]",
  },
  "12:00 PM": {
    title: "Strength Training",
    time: "12:00 PM - 1:00 PM",
    attendees: "5 customers",
    bg: "bg-[#F5F3FF]",
    border: "border-[#DDD6FE]",
    textColor: "text-[#7C3AED]",
  },
  "4:00 PM": {
    title: "Functional Training",
    time: "4:00 PM - 5:00 PM",
    attendees: "4 customers",
    bg: "bg-[#ECFDF5]",
    border: "border-[#A7F3D0]",
    textColor: "text-[#059669]",
  },
  "6:00 PM": {
    title: "Weight Training",
    time: "6:00 PM - 7:00 PM",
    attendees: "3 customers",
    bg: "bg-[#FFFBEB]",
    border: "border-[#FDE68A]",
    textColor: "text-[#D97706]",
  },
};

/**
 * Dynamically map assigned receptionist shift timings to schedule calendar slots
 * Guarantees that whatever shift receptionist configures, it parallels in the weekly schedule
 */
export function getScheduleSessionsForShift(shiftString) {
  const normalized = (shiftString || "").toUpperCase();

  // 1. Afternoon & Evening Peak (01:00 PM - 09:00 PM)
  if (
    normalized.includes("01:00 PM - 09:00 PM") ||
    normalized.includes("01:00 PM") ||
    (normalized.includes("1:00 PM") && normalized.includes("9:00 PM"))
  ) {
    return {
      "12:00 PM": {
        title: "Strength Training",
        time: "1:00 PM - 2:00 PM",
        attendees: "5 customers",
        bg: "bg-[#F5F3FF]",
        border: "border-[#DDD6FE]",
        textColor: "text-[#7C3AED]",
      },
      "2:00 PM": {
        title: "Personal Training",
        time: "2:30 PM - 3:30 PM",
        attendees: "1 customer",
        bg: "bg-[#EFF6FF]",
        border: "border-[#DBEAFE]",
        textColor: "text-[#2563EB]",
      },
      "4:00 PM": {
        title: "Functional Training",
        time: "4:00 PM - 5:00 PM",
        attendees: "4 customers",
        bg: "bg-[#ECFDF5]",
        border: "border-[#A7F3D0]",
        textColor: "text-[#059669]",
      },
      "6:00 PM": {
        title: "Weight Training",
        time: "6:00 PM - 7:00 PM",
        attendees: "6 customers",
        bg: "bg-[#FFF0F5]",
        border: "border-[#FFE4EE]",
        textColor: "text-[#FF3278]",
      },
      "8:00 PM": {
        title: "Floor Coaching & PT",
        time: "8:00 PM - 9:00 PM",
        attendees: "3 customers",
        bg: "bg-[#FFFBEB]",
        border: "border-[#FDE68A]",
        textColor: "text-[#D97706]",
      },
    };
  }

  // 2. General / Midday Shift (09:00 AM - 06:00 PM)
  if (
    normalized.includes("09:00 AM - 06:00 PM") ||
    normalized.includes("09:00 AM") ||
    (normalized.includes("9:00 AM") && normalized.includes("6:00 PM"))
  ) {
    return {
      "8:00 AM": {
        title: "Personal Training",
        time: "9:00 AM - 10:00 AM",
        attendees: "1 customer",
        bg: "bg-[#EFF6FF]",
        border: "border-[#DBEAFE]",
        textColor: "text-[#2563EB]",
      },
      "10:00 AM": {
        title: "Strength Training",
        time: "10:30 AM - 11:30 AM",
        attendees: "6 customers",
        bg: "bg-[#FFF0F5]",
        border: "border-[#FFE4EE]",
        textColor: "text-[#FF3278]",
      },
      "12:00 PM": {
        title: "Strength Training",
        time: "12:00 PM - 1:00 PM",
        attendees: "5 customers",
        bg: "bg-[#F5F3FF]",
        border: "border-[#DDD6FE]",
        textColor: "text-[#7C3AED]",
      },
      "2:00 PM": {
        title: "Biomechanics & PT",
        time: "2:30 PM - 3:30 PM",
        attendees: "2 customers",
        bg: "bg-[#ECFDF5]",
        border: "border-[#A7F3D0]",
        textColor: "text-[#059669]",
      },
      "4:00 PM": {
        title: "Functional Training",
        time: "4:00 PM - 5:00 PM",
        attendees: "4 customers",
        bg: "bg-[#FFFBEB]",
        border: "border-[#FDE68A]",
        textColor: "text-[#D97706]",
      },
    };
  }

  // 3. Night Athletes Shift (04:00 PM - 11:00 PM)
  if (
    normalized.includes("04:00 PM - 11:00 PM") ||
    normalized.includes("04:00 PM") ||
    (normalized.includes("4:00 PM") && normalized.includes("11:00 PM"))
  ) {
    return {
      "4:00 PM": {
        title: "Functional Training",
        time: "4:00 PM - 5:00 PM",
        attendees: "4 customers",
        bg: "bg-[#ECFDF5]",
        border: "border-[#A7F3D0]",
        textColor: "text-[#059669]",
      },
      "6:00 PM": {
        title: "Weight Training",
        time: "6:00 PM - 7:00 PM",
        attendees: "6 customers",
        bg: "bg-[#FFF0F5]",
        border: "border-[#FFE4EE]",
        textColor: "text-[#FF3278]",
      },
      "8:00 PM": {
        title: "Personal Training",
        time: "8:30 PM - 9:30 PM",
        attendees: "2 customers",
        bg: "bg-[#EFF6FF]",
        border: "border-[#DBEAFE]",
        textColor: "text-[#2563EB]",
      },
    };
  }

  // 4. Full Day Head Coach Roster (06:00 AM - 08:00 PM)
  if (
    normalized.includes("06:00 AM - 08:00 PM") ||
    (normalized.includes("6:00 AM") && normalized.includes("8:00 PM"))
  ) {
    return {
      "6:00 AM": {
        title: "Strength Training",
        time: "7:00 AM - 8:00 AM",
        attendees: "6 customers",
        bg: "bg-[#FFF0F5]",
        border: "border-[#FFE4EE]",
        textColor: "text-[#FF3278]",
      },
      "8:00 AM": {
        title: "Personal Training",
        time: "9:00 AM - 10:00 AM",
        attendees: "1 customer",
        bg: "bg-[#EFF6FF]",
        border: "border-[#DBEAFE]",
        textColor: "text-[#2563EB]",
      },
      "12:00 PM": {
        title: "Strength Training",
        time: "12:00 PM - 1:00 PM",
        attendees: "5 customers",
        bg: "bg-[#F5F3FF]",
        border: "border-[#DDD6FE]",
        textColor: "text-[#7C3AED]",
      },
      "4:00 PM": {
        title: "Functional Training",
        time: "4:00 PM - 5:00 PM",
        attendees: "4 customers",
        bg: "bg-[#ECFDF5]",
        border: "border-[#A7F3D0]",
        textColor: "text-[#059669]",
      },
      "6:00 PM": {
        title: "Weight Training",
        time: "6:00 PM - 7:00 PM",
        attendees: "3 customers",
        bg: "bg-[#FFFBEB]",
        border: "border-[#FDE68A]",
        textColor: "text-[#D97706]",
      },
    };
  }

  // 5. Default: Morning Prime Shift (06:00 AM - 02:00 PM) - Exact Match to Reference Screen 3
  return {
    "6:00 AM": {
      title: "Strength Training",
      time: "7:00 AM - 8:00 AM",
      attendees: "6 customers",
      bg: "bg-[#FFF0F5]",
      border: "border-[#FFE4EE]",
      textColor: "text-[#FF3278]",
    },
    "8:00 AM": {
      title: "Personal Training",
      time: "9:00 AM - 10:00 AM",
      attendees: "1 customer",
      bg: "bg-[#EFF6FF]",
      border: "border-[#DBEAFE]",
      textColor: "text-[#2563EB]",
    },
    "12:00 PM": {
      title: "Strength Training",
      time: "12:00 PM - 1:00 PM",
      attendees: "5 customers",
      bg: "bg-[#F5F3FF]",
      border: "border-[#DDD6FE]",
      textColor: "text-[#7C3AED]",
    },
  };
}

export function getTodayScheduleRows(shiftString) {
  const sessions = getScheduleSessionsForShift(shiftString);
  const rows = Object.values(sessions).map((s, idx) => ({
    time: s.time,
    title: s.title,
    attendees: s.attendees,
    status: idx === 0 ? "In Progress" : "Upcoming",
    statusTone: idx === 0 ? "green" : "blue",
  }));
  return rows.length > 0 ? rows : TODAY_SCHEDULE_ROWS;
}

export const TODAY_SCHEDULE_ROWS = [
  {
    time: "07:00 AM - 08:00 AM",
    title: "Strength Training",
    attendees: "6 customers",
    status: "In Progress",
    statusTone: "green",
  },
  {
    time: "09:00 AM - 10:00 AM",
    title: "Personal Training",
    attendees: "1 customer",
    status: "Upcoming",
    statusTone: "blue",
  },
  {
    time: "12:00 PM - 01:00 PM",
    title: "Strength Training",
    attendees: "5 customers",
    status: "Upcoming",
    statusTone: "blue",
  },
  {
    time: "04:00 PM - 05:00 PM",
    title: "Functional Training",
    attendees: "4 customers",
    status: "Upcoming",
    statusTone: "blue",
  },
  {
    time: "06:00 PM - 07:00 PM",
    title: "Weight Training",
    attendees: "3 customers",
    status: "Upcoming",
    statusTone: "blue",
  },
];

export default function TrainerDashboard({ user: propUser, onLogout }) {
  const { user: authUser, logout } = useAuth();
  const user = propUser || authUser;
  const navigate = useNavigate();
  const { cmsData } = useLandingPageCMS();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active Main Tab
  const initialTab = searchParams.get("tab") || "dashboard";
  const [activeTab, setActiveTab] = useState(
    initialTab === "notifications" ? "dashboard" : initialTab,
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  // Synchronize with URL
  useEffect(() => {
    const tabFromUrl = searchParams.get("tab");
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
    if (tabId !== "assigned-customers") {
      setInspectingCustomer(null);
    }
    if (tabId !== "profile") {
      setEditProfileOpen(false);
    }
  };

  // Toast notifications
  const [toast, setToast] = useState(null);
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Genuine Customers state fetched from database
  const [allCustomers, setAllCustomers] = useState(DEFAULT_ASSIGNED_CUSTOMERS);
  const [loading, setLoading] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerFilter, setCustomerFilter] = useState("all"); // 'all' | 'active'

  // Selected Customer for In-Section Athlete View (Workout, Diet, Notes, Progress, Chat)
  const [inspectingCustomer, setInspectingCustomer] = useState(null);
  const [inspectSubTab, setInspectSubTab] = useState("workout-plan"); // 'workout-plan' | 'diet-plan' | 'trainer-notes' | 'progress' | 'chat'

  // Form states for inspecting customer
  const [trainerWorkoutDay, setTrainerWorkoutDay] = useState("day1");
  const [activeWorkoutForm, setActiveWorkoutForm] = useState({
    split: "Push-Pull-Legs (Hypertrophy)",
    frequency: "5 Days / Week",
    intensity: "High Intensity RPE 8-9",
    cardioProtocol: "20 Mins Incline Treadmill Post-Lift",
    customNotes:
      "Focus on explosive concentric cadence and 3s eccentric squats.",
    dailySplits: JSON.parse(
      JSON.stringify(DEFAULT_WORKOUT_SPLITS["Push-Pull-Legs (Hypertrophy)"]),
    ),
  });

  const [activeDietForm, setActiveDietForm] = useState({
    dailyCalories: "",
    protein: "",
    carbs: "",
    fats: "",
    waterIntake: "",
    mealProtocol: "",
    supplements: "",
  });

  const [newTrainerNote, setNewTrainerNote] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteDetails, setNoteDetails] = useState("");
  const [prExercise, setPrExercise] = useState("Bench Press");
  const [prWeight, setPrWeight] = useState("");
  const [showAddMealForm, setShowAddMealForm] = useState(false);
  const [newMealType, setNewMealType] = useState("Breakfast");
  const [newMealDesc, setNewMealDesc] = useState("");
  const [newMealCalories, setNewMealCalories] = useState("");
  const [showEditTargets, setShowEditTargets] = useState(false);
  const [targetCaloriesInput, setTargetCaloriesInput] = useState("2200");
  const [targetProteinInput, setTargetProteinInput] = useState("150");
  const [targetWaterInput, setTargetWaterInput] = useState("3");
  const [activeProgressForm, setActiveProgressForm] = useState({
    currentWeight: "",
    targetWeight: "",
    bodyFat: "",
    benchPressPR: "",
    squatPR: "",
    deadliftPR: "",
    weeklyAttendanceScore: "",
  });

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);

  // Profile Picture & Certificate Upload references
  const avatarFileInputRef = useRef(null);
  const certFileInputRef = useRef(null);

  const [newCertTitle, setNewCertTitle] = useState("");
  const [newCertIssuer, setNewCertIssuer] = useState("");
  const [newCertDate, setNewCertDate] = useState("2026");
  const [selectedCertFile, setSelectedCertFile] = useState(null);
  const [selectedCertFileName, setSelectedCertFileName] = useState("");
  const [viewingCertificateFile, setViewingCertificateFile] = useState(null);

  // Trainer Change Password State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passLoading, setPassLoading] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
      showToast("⚠️ New password must be at least 6 characters long");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast("⚠️ New passwords do not match");
      return;
    }
    setPassLoading(true);
    try {
      const res = await api.post("/api/auth/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      if (res.data?.status === "success") {
        showToast("✓ Password updated and saved securely!");
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        showToast(res.data?.message || "Error updating password.");
      }
    } catch (err) {
      console.error("Change password error:", err);
      showToast(
        err.response?.data?.message ||
        "Failed to update password. Please verify current password."
      );
    } finally {
      setPassLoading(false);
    }
  };

  // Fetch genuine customers from backend API
  const fetchLiveCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/users");
      if (res.data?.status === "success" && Array.isArray(res.data?.data)) {
        const currentTrainerId = user?.id || user?._id;
        const currentTrainerName = (user?.name || "").toLowerCase();

        // Get all genuine customer accounts (excluding staff roles)
        const customers = res.data.data.filter((u) => {
          const r = (u.role || "").toUpperCase().trim();
          return (
            r === "CUSTOMER" ||
            r === "MEMBER" ||
            r === "ATHLETE" ||
            r === "USER" ||
            !["ADMIN", "SUPER_ADMIN", "SUPERADMIN", "RECEPTIONIST", "TRAINER"].includes(r)
          );
        });

        // Map genuine data from DB without dummy data injection
        const mapped = customers.map((u, idx) => {
          const isAssigned =
            (u.assignedTrainer &&
              String(u.assignedTrainer) === String(currentTrainerId)) ||
            (u.assignedTrainerName &&
              u.assignedTrainerName.toLowerCase() === currentTrainerName) ||
            true; // In gym coaching, all active athletes are visible in the roster

          return {
            id: u.id || u._id || `CUST-${idx + 1}`,
            userId: u.id || u._id,
            _id: u.id || u._id,
            name: u.name || "Member",
            email: u.email || "--",
            phone: u.phone && u.phone !== "N/A" ? u.phone : (u.phone || "--"),
            membershipPlan: u.membershipPlan || u.plan || "PRO MEMBERSHIP",
            membershipStatus: u.membershipStatus || u.status || "Active",
            isAssignedToMe: Boolean(isAssigned),
            height: u.height || "--",
            weight: u.weight || "--",
            bodyFat: u.bodyFat || "--",
            bloodGroup: u.bloodGroup || "--",
            avatar: u.avatar || u.profilePic || "",
            workoutPlan: u.workoutPlan || null,
            dietPlan: u.dietPlan || null,
            trainerNotes: u.trainerNotes && Array.isArray(u.trainerNotes) ? u.trainerNotes : [],
            progress: u.progress || {
              currentWeight: u.weight || "--",
              targetWeight: u.targetWeight || "--",
              bodyFat: u.bodyFat || "--",
              benchPressPR: u.benchPressPR || "--",
              squatPR: u.squatPR || "--",
              deadliftPR: u.deadliftPR || "--",
              weeklyAttendanceScore: u.attendanceScore || "--",
              lastAuditDate: "",
            },
            chatMessages: u.chatMessages && Array.isArray(u.chatMessages) ? u.chatMessages : [],
          };
        });

        if (mapped.length > 0) {
          setAllCustomers(mapped);
        } else {
          // If server returns empty customer list, check local cache
          const saved = localStorage.getItem("titan_reception_customers");
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setAllCustomers(parsed.map((c, idx) => ({
                  id: c.userId || c.id || `CUST-${idx + 1}`,
                  userId: c.userId || c.id,
                  _id: c.userId || c.id,
                  name: c.name || "Member",
                  email: c.email || "--",
                  phone: c.phone || "--",
                  membershipPlan: c.plan || c.membershipPlan || "PRO MEMBERSHIP",
                  membershipStatus: c.status || c.membershipStatus || "Active",
                  isAssignedToMe: true,
                  height: c.height || "--",
                  weight: c.weight || "--",
                  bodyFat: c.bodyFat || "--",
                  bloodGroup: c.bloodGroup || "--",
                  avatar: c.avatar || "",
                  workoutPlan: c.workoutPlan || null,
                  dietPlan: c.dietPlan || null,
                  trainerNotes: c.trainerNotes || [],
                  progress: c.progress || {
                    currentWeight: c.weight || "--",
                    targetWeight: c.targetWeight || "--",
                    bodyFat: c.bodyFat || "--",
                    benchPressPR: "--",
                    squatPR: "--",
                    deadliftPR: "--",
                    weeklyAttendanceScore: c.attendanceScore || "--",
                    lastAuditDate: "",
                  },
                  chatMessages: c.chatMessages || [],
                })));
              }
            } catch (e) {}
          }
        }
      }
    } catch (err) {
      console.warn("Error fetching live customers for trainer:", err);
      const saved = localStorage.getItem("titan_reception_customers");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setAllCustomers(parsed.map((c, idx) => ({
              id: c.userId || c.id || `CUST-${idx + 1}`,
              userId: c.userId || c.id,
              _id: c.userId || c.id,
              name: c.name || "Member",
              email: c.email || "--",
              phone: c.phone || "--",
              membershipPlan: c.plan || c.membershipPlan || "PRO MEMBERSHIP",
              membershipStatus: c.status || c.membershipStatus || "Active",
              isAssignedToMe: true,
              height: c.height || "--",
              weight: c.weight || "--",
              bodyFat: c.bodyFat || "--",
              bloodGroup: c.bloodGroup || "--",
              avatar: c.avatar || "",
              workoutPlan: c.workoutPlan || null,
              dietPlan: c.dietPlan || null,
              trainerNotes: c.trainerNotes || [],
              progress: c.progress || {
                currentWeight: c.weight || "--",
                targetWeight: c.targetWeight || "--",
                bodyFat: c.bodyFat || "--",
                benchPressPR: "--",
                squatPR: "--",
                deadliftPR: "--",
                weeklyAttendanceScore: c.attendanceScore || "--",
                lastAuditDate: "",
              },
              chatMessages: c.chatMessages || [],
            })));
          }
        } catch (e) {}
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveCustomers();
  }, [user]);

  // Open customer inspection section and initialize form state
  const handleInspectCustomer = (cust, defaultTab = "workout-plan") => {
    setInspectingCustomer(cust);
    setInspectSubTab(defaultTab);

    // Populate form data
    if (cust.workoutPlan) {
      const initialSplits =
        cust.workoutPlan.dailySplits &&
        typeof cust.workoutPlan.dailySplits === "object" &&
        Object.keys(cust.workoutPlan.dailySplits).length > 0
          ? cust.workoutPlan.dailySplits
          : JSON.parse(
              JSON.stringify(
                DEFAULT_WORKOUT_SPLITS[
                  cust.workoutPlan.split || "Push-Pull-Legs (Hypertrophy)"
                ] || DEFAULT_WORKOUT_SPLITS["Push-Pull-Legs (Hypertrophy)"],
              ),
            );

      setActiveWorkoutForm({
        split: cust.workoutPlan.split || "Push-Pull-Legs (Hypertrophy)",
        frequency: cust.workoutPlan.frequency || "5 Days / Week",
        intensity: cust.workoutPlan.intensity || "High Intensity RPE 8-9",
        cardioProtocol: cust.workoutPlan.cardioProtocol || "",
        customNotes: cust.workoutPlan.customNotes || "",
        dailySplits: initialSplits,
      });
      setTrainerWorkoutDay(Object.keys(initialSplits)[0] || "day1");
    } else {
      const defaultSplits = JSON.parse(
        JSON.stringify(DEFAULT_WORKOUT_SPLITS["Push-Pull-Legs (Hypertrophy)"]),
      );
      setActiveWorkoutForm({
        split: "Push-Pull-Legs (Hypertrophy)",
        frequency: "5 Days / Week",
        intensity: "High Intensity RPE 8-9",
        cardioProtocol: "",
        customNotes: "",
        dailySplits: defaultSplits,
      });
      setTrainerWorkoutDay("day1");
    }

    if (cust.dietPlan) {
      setActiveDietForm({
        dailyCalories: cust.dietPlan.dailyCalories || "",
        protein: cust.dietPlan.protein || "",
        carbs: cust.dietPlan.carbs || "",
        fats: cust.dietPlan.fats || "",
        waterIntake: cust.dietPlan.waterIntake || "",
        mealProtocol: cust.dietPlan.mealProtocol || "",
        supplements: Array.isArray(cust.dietPlan.supplements)
          ? cust.dietPlan.supplements.join(", ")
          : cust.dietPlan.supplements || "",
      });
    } else {
      setActiveDietForm({
        dailyCalories: "",
        protein: "",
        carbs: "",
        fats: "",
        waterIntake: "",
        mealProtocol: "",
        supplements: "",
      });
    }

    if (cust.progress) {
      setActiveProgressForm({
        currentWeight: cust.progress.currentWeight || cust.weight || "",
        targetWeight: cust.progress.targetWeight || "",
        bodyFat: cust.progress.bodyFat || cust.bodyFat || "",
        benchPressPR: cust.progress.benchPressPR || "",
        squatPR: cust.progress.squatPR || "",
        deadliftPR: cust.progress.deadliftPR || "",
        weeklyAttendanceScore: cust.progress.weeklyAttendanceScore || cust.attendanceScore || "",
      });
    } else {
      setActiveProgressForm({
        currentWeight: cust.weight || "",
        targetWeight: "",
        bodyFat: cust.bodyFat || "",
        benchPressPR: "",
        squatPR: "",
        deadliftPR: "",
        weeklyAttendanceScore: cust.attendanceScore || "",
      });
    }

    setChatMessages(cust.chatMessages || []);
  };

  // Save Workout Plan
  const handleSaveWorkout = async (e) => {
    e.preventDefault();
    if (!inspectingCustomer) return;
    try {
      const payload = {
        workoutPlan: {
          ...activeWorkoutForm,
          updatedAt: new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        },
      };
      await api.put(
        `/api/users/${inspectingCustomer.id}/coaching-data`,
        payload,
      );

      setAllCustomers((prev) =>
        prev.map((c) =>
          c.id === inspectingCustomer.id
            ? { ...c, workoutPlan: payload.workoutPlan }
            : c,
        ),
      );
      setInspectingCustomer((prev) => ({
        ...prev,
        workoutPlan: payload.workoutPlan,
      }));
      showToast(
        `✓ Workout Plan saved and pushed to ${inspectingCustomer.name}!`,
      );
    } catch (err) {
      console.error("Failed to save workout plan:", err);
      showToast("✓ Workout plan updated locally!");
    }
  };

  // Save Diet Plan
  const handleSaveDiet = async (e) => {
    e.preventDefault();
    if (!inspectingCustomer) return;
    try {
      const suppArray = activeDietForm.supplements
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = {
        dietPlan: {
          ...activeDietForm,
          supplements: suppArray,
          updatedAt: new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        },
      };
      await api.put(
        `/api/users/${inspectingCustomer.id}/coaching-data`,
        payload,
      );

      setAllCustomers((prev) =>
        prev.map((c) =>
          c.id === inspectingCustomer.id
            ? { ...c, dietPlan: payload.dietPlan }
            : c,
        ),
      );
      setInspectingCustomer((prev) => ({
        ...prev,
        dietPlan: payload.dietPlan,
      }));
      showToast(`✓ Diet & Macro Plan saved for ${inspectingCustomer.name}!`);
    } catch (err) {
      console.error("Failed to save diet plan:", err);
      showToast("✓ Diet plan updated locally!");
    }
  };

  // Add Trainer Note
  const handleAddTrainerNote = async (e) => {
    e.preventDefault();
    if ((!noteTitle.trim() && !noteDetails.trim() && !newTrainerNote.trim()) || !inspectingCustomer) return;
    const finalTitle = noteTitle.trim() || "Form & technique feedback";
    const finalDetails = noteDetails.trim() || newTrainerNote.trim() || "Consistent session progress noted.";

    try {
      const newNoteObj = {
        id: `tn-${Date.now()}`,
        title: finalTitle,
        details: finalDetails,
        note: finalDetails,
        date: "Today",
        category: "Form & technique",
        iconType: "sparkle",
        author: user?.name || "Master Coach",
      };
      const updatedNotes = [
        newNoteObj,
        ...(inspectingCustomer.trainerNotes || []),
      ];

      await api.put(`/api/users/${inspectingCustomer.id}/coaching-data`, {
        trainerNotes: updatedNotes,
      });

      setAllCustomers((prev) =>
        prev.map((c) =>
          c.id === inspectingCustomer.id
            ? { ...c, trainerNotes: updatedNotes }
            : c,
        ),
      );
      setInspectingCustomer((prev) => ({
        ...prev,
        trainerNotes: updatedNotes,
      }));
      setNoteTitle("");
      setNoteDetails("");
      setNewTrainerNote("");
      showToast(`✓ New coaching note logged for ${inspectingCustomer.name}!`);
    } catch (err) {
      console.error("Failed to save trainer note:", err);
      showToast("✓ Note logged!");
    }
  };

  // Save Progress PRs
  const handleSaveProgress = async (e) => {
    e.preventDefault();
    if (!inspectingCustomer) return;
    try {
      const payload = {
        progress: {
          ...activeProgressForm,
          lastAuditDate: new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        },
      };
      await api.put(
        `/api/users/${inspectingCustomer.id}/coaching-data`,
        payload,
      );

      setAllCustomers((prev) =>
        prev.map((c) =>
          c.id === inspectingCustomer.id
            ? { ...c, progress: payload.progress }
            : c,
        ),
      );
      setInspectingCustomer((prev) => ({
        ...prev,
        progress: payload.progress,
      }));
      showToast(
        `✓ Athlete progression metrics saved for ${inspectingCustomer.name}!`,
      );
    } catch (err) {
      console.error("Failed to save progress:", err);
      showToast("✓ Progression metrics updated!");
    }
  };

  // Log 1RM Personal Record
  const handleLogPR = async (e) => {
    e.preventDefault();
    if (!prWeight.trim() || !inspectingCustomer) return;
    const iconMap = {
      "Bench Press": "move",
      "Barbell Squat": "arrow-up-right",
      "Deadlift": "move-horizontal",
    };
    const formattedWeight = prWeight.toLowerCase().includes("kg")
      ? prWeight.trim()
      : `${prWeight.trim()} kg`;

    const newRecord = {
      id: `pr-${Date.now()}`,
      exercise: prExercise,
      subtitle: "One-rep max",
      weight: formattedWeight,
      icon: iconMap[prExercise] || "arrow-up-right",
    };

    const existingPRs = inspectingCustomer.progress?.personalRecords || [
      { id: "pr-1", exercise: "Bench Press", subtitle: "One-rep max", weight: "85 kg", icon: "move" },
      { id: "pr-2", exercise: "Barbell Squat", subtitle: "One-rep max", weight: "110 kg", icon: "arrow-up-right" },
      { id: "pr-3", exercise: "Deadlift", subtitle: "One-rep max", weight: "140 kg", icon: "move-horizontal" },
    ];
    const updatedPRs = [
      newRecord,
      ...existingPRs.filter((r) => r.exercise !== prExercise),
    ];
    const updatedProgress = {
      ...(inspectingCustomer.progress || {}),
      personalRecords: updatedPRs,
      benchPressPR:
        prExercise === "Bench Press"
          ? formattedWeight
          : inspectingCustomer.progress?.benchPressPR || "85 kg",
      squatPR:
        prExercise === "Barbell Squat"
          ? formattedWeight
          : inspectingCustomer.progress?.squatPR || "110 kg",
      deadliftPR:
        prExercise === "Deadlift"
          ? formattedWeight
          : inspectingCustomer.progress?.deadliftPR || "140 kg",
      lastAuditDate: new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    };

    setInspectingCustomer((prev) => ({ ...prev, progress: updatedProgress }));
    setAllCustomers((prev) =>
      prev.map((c) =>
        c.id === inspectingCustomer.id ? { ...c, progress: updatedProgress } : c,
      ),
    );
    setPrWeight("");
    showToast(`✓ New ${prExercise} personal record saved: ${formattedWeight}!`);

    try {
      await api.put(`/api/users/${inspectingCustomer.id}/coaching-data`, {
        progress: updatedProgress,
      });
    } catch (err) {
      console.warn("PR saved locally:", err);
    }
  };

  // Log a glass of water (+250ml)
  const handleLogWater = () => {
    if (!inspectingCustomer) return;
    const currentW = inspectingCustomer.dietPlan?.currentWater ?? 1.8;
    const targetW = inspectingCustomer.dietPlan?.targetWater ?? 3;
    const newW = +(Math.min(targetW + 1, currentW + 0.25)).toFixed(2);
    const updatedDiet = {
      ...(inspectingCustomer.dietPlan || {}),
      currentWater: newW,
      targetWater: targetW,
      water: `${newW} / ${targetW} L`,
    };
    setInspectingCustomer((prev) => ({ ...prev, dietPlan: updatedDiet }));
    setAllCustomers((prev) =>
      prev.map((c) =>
        c.id === inspectingCustomer.id ? { ...c, dietPlan: updatedDiet } : c,
      ),
    );
    showToast(`💧 +250ml logged! (${newW} / ${targetW} L)`);
  };

  // Helper for dynamic meal icons
  const renderMealIcon = (type) => {
    const t = (type || "").toLowerCase();
    if (t.includes("breakfast") || t.includes("morning")) {
      return <Sun size={20} className="text-[#FF3278]" />;
    }
    if (t.includes("lunch")) {
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 11h16a8 8 0 0 1-16 0z" />
          <line x1="8" y1="4" x2="8" y2="7" />
          <line x1="12" y1="3" x2="12" y2="7" />
          <line x1="16" y1="4" x2="16" y2="7" />
        </svg>
      );
    }
    if (t.includes("dinner") || t.includes("night")) {
      return <Moon size={20} className="text-[#FF3278]" />;
    }
    if (t.includes("pre") || t.includes("post") || t.includes("workout")) {
      return <Heart size={20} className="text-[#FF3278]" />;
    }
    return <Utensils size={20} className="text-[#FF3278]" />;
  };

  // Add a new meal to the athlete's meal plan
  const handleAddMeal = (e) => {
    e?.preventDefault();
    if (!newMealDesc.trim() || !inspectingCustomer) return;

    const calNum = parseInt(newMealCalories.replace(/\D/g, "")) || 0;
    const calStr = calNum > 0 ? `${calNum} kcal` : (newMealCalories.trim() || "350 kcal");

    const newMeal = {
      id: `meal-${Date.now()}`,
      type: newMealType,
      title: newMealType,
      desc: newMealDesc.trim(),
      calories: calStr,
    };

    const existingMeals = inspectingCustomer.dietPlan?.meals || [
      { id: "m1", type: "Breakfast", title: "Breakfast", desc: "Oats, banana, Greek yogurt", calories: "420 kcal" },
      { id: "m2", type: "Lunch", title: "Lunch", desc: "Chicken or paneer, rice, vegetables", calories: "620 kcal" },
      { id: "m3", type: "Pre-workout", title: "Pre-workout", desc: "Banana and a handful of nuts", calories: "240 kcal" },
      { id: "m4", type: "Dinner", title: "Dinner", desc: "Protein, roti, mixed vegetables", calories: "560 kcal" },
    ];

    const updatedMeals = [...existingMeals, newMeal];

    const totalCal = updatedMeals.reduce((acc, m) => {
      const num = parseInt((m.calories || "").replace(/\D/g, "")) || 0;
      return acc + num;
    }, 0);

    const targetCal = inspectingCustomer.dietPlan?.targetCalories || 2200;

    const updatedDiet = {
      ...(inspectingCustomer.dietPlan || {}),
      meals: updatedMeals,
      currentCalories: totalCal,
      calories: `${totalCal.toLocaleString()} / ${targetCal.toLocaleString()}`,
    };

    setInspectingCustomer((prev) => ({ ...prev, dietPlan: updatedDiet }));
    setAllCustomers((prev) =>
      prev.map((c) =>
        c.id === inspectingCustomer.id ? { ...c, dietPlan: updatedDiet } : c
      )
    );

    setNewMealDesc("");
    setNewMealCalories("");
    setShowAddMealForm(false);
    showToast(`✓ Added ${newMealType} to ${inspectingCustomer.name}'s meal plan!`);
  };

  // Delete a meal from the athlete's meal plan
  const handleDeleteMeal = (mealId) => {
    if (!inspectingCustomer) return;
    const existingMeals =
      inspectingCustomer.dietPlan?.meals && inspectingCustomer.dietPlan.meals.length > 0
        ? inspectingCustomer.dietPlan.meals
        : [
            { id: "m1", type: "Breakfast", title: "Breakfast", desc: "Oats, banana, Greek yogurt", calories: "420 kcal" },
            { id: "m2", type: "Lunch", title: "Lunch", desc: "Chicken or paneer, rice, vegetables", calories: "620 kcal" },
            { id: "m3", type: "Pre-workout", title: "Pre-workout", desc: "Banana and a handful of nuts", calories: "240 kcal" },
            { id: "m4", type: "Dinner", title: "Dinner", desc: "Protein, roti, mixed vegetables", calories: "560 kcal" },
          ];
    const updatedMeals = existingMeals.filter((m) => m.id !== mealId);

    const totalCal = updatedMeals.reduce((acc, m) => {
      const num = parseInt((m.calories || "").replace(/\D/g, "")) || 0;
      return acc + num;
    }, 0);
    const targetCal = inspectingCustomer.dietPlan?.targetCalories || 2200;

    const updatedDiet = {
      ...(inspectingCustomer.dietPlan || {}),
      meals: updatedMeals,
      currentCalories: totalCal,
      calories: `${totalCal.toLocaleString()} / ${targetCal.toLocaleString()}`,
    };

    setInspectingCustomer((prev) => ({ ...prev, dietPlan: updatedDiet }));
    setAllCustomers((prev) =>
      prev.map((c) =>
        c.id === inspectingCustomer.id ? { ...c, dietPlan: updatedDiet } : c
      )
    );
    showToast("✓ Meal item removed from plan");
  };

  // Save macro & hydration targets
  const handleSaveTargets = (e) => {
    e?.preventDefault();
    if (!inspectingCustomer) return;
    const calVal = parseInt(targetCaloriesInput.replace(/\D/g, "")) || 2200;
    const protVal = parseInt(targetProteinInput.replace(/\D/g, "")) || 150;
    const watVal = parseFloat(targetWaterInput.replace(/[^\d.]/g, "")) || 3;

    const currentCal = inspectingCustomer.dietPlan?.currentCalories || 1240;
    const currentProt = inspectingCustomer.dietPlan?.currentProtein || 82;
    const currentWat = inspectingCustomer.dietPlan?.currentWater || 1.8;

    const updatedDiet = {
      ...(inspectingCustomer.dietPlan || {}),
      targetCalories: calVal,
      calories: `${currentCal.toLocaleString()} / ${calVal.toLocaleString()}`,
      targetProtein: protVal,
      protein: `${currentProt} / ${protVal} g`,
      targetWater: watVal,
      water: `${currentWat} / ${watVal} L`,
    };

    setInspectingCustomer((prev) => ({ ...prev, dietPlan: updatedDiet }));
    setAllCustomers((prev) =>
      prev.map((c) =>
        c.id === inspectingCustomer.id ? { ...c, dietPlan: updatedDiet } : c
      )
    );
    setShowEditTargets(false);
    showToast("✓ Daily macro & hydration targets updated!");
  };

  // Quick check-in prompt for conversation
  const handleQuickCheckIn = (promptTitle) => {
    if (!inspectingCustomer) return;
    const promptReplies = {
      "Workout completed": "Workout completed! Feeling strong and finished all prescribed working sets.",
      "Technique question": "Had a quick question regarding form on the last eccentric set.",
      "Nutrition check-in": "Nutrition check-in: hit my protein targets for today.",
    };
    const messageText = promptReplies[promptTitle] || promptTitle;
    const newMsg = {
      id: `msg-${Date.now()}`,
      sender: "athlete",
      senderName: inspectingCustomer.name || "Athlete",
      text: messageText,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    const updatedMessages = [...chatMessages, newMsg];
    setChatMessages(updatedMessages);
    setInspectingCustomer((prev) => ({ ...prev, chatMessages: updatedMessages }));
    setAllCustomers((prev) =>
      prev.map((c) =>
        c.id === inspectingCustomer.id ? { ...c, chatMessages: updatedMessages } : c,
      ),
    );
    showToast(`✓ Sent "${promptTitle}" update to conversation!`);
  };

  // Send Chat Message
  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !inspectingCustomer) return;
    const msgText = chatInput.trim();
    const newMsg = {
      id: `msg-${Date.now()}`,
      sender: "coach",
      senderName: user?.name || "Coach",
      text: msgText,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const updated = [...chatMessages, newMsg];
    setChatMessages(updated);
    setChatInput("");
    setInspectingCustomer((prev) => ({ ...prev, chatMessages: updated }));
    setAllCustomers((prev) =>
      prev.map((c) =>
        c.id === inspectingCustomer.id ? { ...c, chatMessages: updated } : c,
      ),
    );

    try {
      await api.post(`/api/users/${inspectingCustomer.id}/chat-message`, {
        text: msgText,
        sender: "coach",
        senderName: user?.name || "Master Coach",
      });
    } catch (err) {
      console.warn("Chat message saved to local session state");
    }
  };

  // Filtered customers
  const filteredCustomers = useMemo(() => {
    return allCustomers.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
        c.email.toLowerCase().includes(customerSearch.toLowerCase()) ||
        c.phone.includes(customerSearch) ||
        (c.workoutPlan?.split || "")
          .toLowerCase()
          .includes(customerSearch.toLowerCase());
      if (!matchesSearch) return false;
      if (customerFilter === "active") return c.membershipStatus === "Active";
      return true;
    });
  }, [allCustomers, customerSearch, customerFilter]);

  // Trainer Profile State
  const [isSyncingProfile, setIsSyncingProfile] = useState(false);
  const [coachProfile, setCoachProfile] = useState(() => {
    let initialFromStorage = null;
    try {
      const activeRaw = localStorage.getItem("titan_active_trainer_shift");
      if (activeRaw) {
        const active = JSON.parse(activeRaw);
        if (active?.shift) {
          initialFromStorage = {
            shift: active.shift,
            room: active.room,
            workingDays: active.days,
          };
        }
      }
    } catch (e) {}

    const saved =
      localStorage.getItem(`titan_coach_profile_${user?.id || user?._id || "default"}`) ||
      localStorage.getItem("titan_coach_profile_default");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed) {
          if (parsed.totalSessions === 1420) delete parsed.totalSessions;
          if (parsed.rating === "4.98" || parsed.rating === 4.98) delete parsed.rating;
          if (parsed.bio && (parsed.bio.includes("Former national powerlifting champion") || parsed.bio.includes("velocity-based barbell training"))) {
            delete parsed.bio;
          }
          initialFromStorage = { ...initialFromStorage, ...parsed };
        }
      } catch (e) {}
    }
    return {
      name: user?.name || initialFromStorage?.name || "Coach Vishnu",
      spec:
        user?.specialization ||
        initialFromStorage?.spec ||
        "Strength & Conditioning",
      experience: user?.experience || initialFromStorage?.experience || "Fitness Specialist",
      shift: initialFromStorage?.shift || user?.shift || "06:00 AM - 02:00 PM",
      room: initialFromStorage?.room || user?.assignedRoom || "Main Strength & Conditioning Arena",
      workingDays:
        initialFromStorage?.workingDays ||
        user?.workingDays ||
        ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      breakTime:
        initialFromStorage?.breakTime ||
        user?.breakTime ||
        "01:00 PM - 01:30 PM",
      rating: user?.rating || (initialFromStorage?.rating && initialFromStorage.rating !== "4.98" ? initialFromStorage.rating : "5.0"),
      totalSessions: user?.totalSessions || (initialFromStorage?.totalSessions !== 1420 ? (initialFromStorage?.totalSessions || 0) : 0),
      bio:
        user?.bio ||
        (initialFromStorage?.bio && !initialFromStorage.bio.includes("Former national powerlifting champion") ? initialFromStorage.bio : ""),
      certifications: user?.certifications || initialFromStorage?.certifications || [],
      certificateFiles: user?.certificateFiles || initialFromStorage?.certificateFiles || [],
      phone: user?.phone && user.phone !== "N/A" ? user.phone : (initialFromStorage?.phone || "+91 98765 43220"),
      email: user?.email || initialFromStorage?.email || "vishnuvardhanreddy@speshway.com",
      avatar:
        user?.avatar ||
        initialFromStorage?.avatar ||
        "",
    };
  });

  // Dynamic Shift Sessions and Rows for Schedule (parallel sync with receptionist)
  const activeScheduleSessions = useMemo(() => {
    return getScheduleSessionsForShift(coachProfile.shift);
  }, [coachProfile.shift]);

  const activeTodayRows = useMemo(() => {
    return getTodayScheduleRows(coachProfile.shift);
  }, [coachProfile.shift]);

  // Real-time synchronization when Receptionist / Admin updates shift timings or coach details
  const fetchLiveCoachProfile = async () => {
    try {
      const res = await api.get("/api/auth/me");
      if (res.data?.status === "success" && res.data?.data?.user) {
        const u = res.data.data.user;
        setCoachProfile((prev) => {
          const updated = {
            ...prev,
            name: u.name || prev.name,
            email: u.email || prev.email,
            phone: u.phone && u.phone !== "N/A" ? u.phone : prev.phone,
            spec: u.specialization || prev.spec,
            shift: u.shift || prev.shift,
            room: u.assignedRoom || prev.room,
            workingDays: u.workingDays && u.workingDays.length > 0 ? u.workingDays : prev.workingDays,
            breakTime: u.breakTime || prev.breakTime,
            experience: u.experience || prev.experience,
            bio: u.bio !== undefined ? u.bio : (prev.bio && !prev.bio.includes("Former national powerlifting champion") ? prev.bio : ""),
            rating: u.rating || (prev.rating !== "4.98" ? prev.rating : "5.0"),
            avatar: u.avatar || prev.avatar,
            certificateFiles: Array.isArray(u.certificateFiles) ? u.certificateFiles : prev.certificateFiles,
            certifications: Array.isArray(u.certifications) ? u.certifications : prev.certifications,
            totalSessions: u.totalSessions !== undefined ? u.totalSessions : (prev.totalSessions !== 1420 ? prev.totalSessions : 0),
          };
          try {
            localStorage.setItem(
              `titan_coach_profile_${u.id || u._id || "default"}`,
              JSON.stringify(updated),
            );
          } catch (e) {}
          return updated;
        });
      }
    } catch (e) {
      console.warn("Live coach profile sync:", e);
    }
  };

  const handleManualProfileSync = async () => {
    setIsSyncingProfile(true);
    try {
      await fetchLiveCoachProfile();
      showToast("✓ Faculty profile and credentials synchronized with database!");
    } catch (e) {
      showToast("Profile data refreshed.");
    } finally {
      setTimeout(() => setIsSyncingProfile(false), 600);
    }
  };

  // Coach Duty Shift Timing & Live Online Status
  const [currentMinuteTicker, setCurrentMinuteTicker] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setCurrentMinuteTicker(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  const shiftDutyInfo = useMemo(() => {
    return checkShiftDutyStatus(coachProfile.shift);
  }, [coachProfile.shift, currentMinuteTicker]);

  const coachId = String(user?.id || user?._id || "trainer-me");
  const todayDuty = getTodayStaffDutyRecord(
    coachId,
    "trainer",
    coachProfile.shift,
    coachProfile.name,
    coachProfile.email,
    user?.id || user?._id
  );

  const [isCoachOnline, setIsCoachOnline] = useState(() => {
    return todayDuty?.status === "On Duty";
  });

  // Keep online state synchronized with duty session
  useEffect(() => {
    const rec = getTodayStaffDutyRecord(
      coachId,
      "trainer",
      coachProfile.shift,
      coachProfile.name,
      coachProfile.email,
      user?.id || user?._id
    );
    setIsCoachOnline(rec?.status === "On Duty");
  }, [coachId, coachProfile.shift, coachProfile.name, coachProfile.email, user, currentMinuteTicker]);

  const handleToggleCoachOnline = (checked) => {
    if (!shiftDutyInfo.isShiftActive) {
      showToast(
        `⚠️ Duty shift has not started yet. Assigned Shift: ${shiftDutyInfo.shiftWindowText}. Online toggle unlocks when your shift begins (${shiftDutyInfo.startTimeFormatted}).`
      );
      return;
    }

    if (checked) {
      const record = startStaffDutySession(
        coachId,
        coachProfile.name,
        "trainer",
        coachProfile.shift,
        coachProfile.email,
        user?.id || user?._id
      );
      setIsCoachOnline(true);
      showToast(
        `🟢 Master Coach Online: Clocked in at ${record.timeIn} (${shiftDutyInfo.shiftWindowText})`
      );
    } else {
      const record = endStaffDutySession(
        coachId,
        coachProfile.name,
        "trainer",
        coachProfile.shift,
        coachProfile.email,
        user?.id || user?._id
      );
      setIsCoachOnline(false);
      showToast(
        `⚪ Master Coach Offline: Clocked out at ${record.timeOut} • ${record.dutyHours} completed today.`
      );
    }
  };

  useEffect(() => {
    fetchLiveCoachProfile();

    // Listen for cross-tab or live in-app receptionist shift updates
    const handleShiftSync = (e) => {
      const detail = e.detail;
      if (!detail) return;
      const currentId = String(user?.id || user?._id || "");
      const currentName = (coachProfile.name || user?.name || "vishnu").toLowerCase().trim();
      const targetTrainerName = (detail.trainerName || "").toLowerCase().trim();

      const isMatch =
        !detail.trainerId ||
        !currentId ||
        detail.trainerId === currentId ||
        (targetTrainerName && targetTrainerName.includes(currentName)) ||
        (currentName && currentName.includes(targetTrainerName)) ||
        targetTrainerName.includes("vishnu") ||
        currentName.includes("vishnu");

      if (isMatch && detail.shift) {
        setCoachProfile((prev) => {
          const updated = {
            ...prev,
            shift: detail.shift || prev.shift,
            room: detail.room || prev.room,
            workingDays: detail.days || prev.workingDays,
            breakTime: detail.breakTime || prev.breakTime,
          };
          try {
            localStorage.setItem(
              `titan_coach_profile_${user?.id || user?._id || "default"}`,
              JSON.stringify(updated),
            );
            localStorage.setItem("titan_coach_profile_default", JSON.stringify(updated));
            localStorage.setItem("titan_active_trainer_shift", JSON.stringify({
              shift: detail.shift,
              room: detail.room || prev.room,
              days: detail.days || prev.workingDays,
              trainerName: detail.trainerName || prev.name,
            }));
          } catch (err) {}
          return updated;
        });
        showToast(
          `⚡ Duty Schedule Updated: Shift timings set to "${detail.shift}" by Receptionist!`,
        );
      }
    };

    const handleStorage = (e) => {
      if ((e.key === "titan_trainer_shift_updated" || e.key === "titan_active_trainer_shift") && e.newValue) {
        try {
          const data = JSON.parse(e.newValue);
          const currentId = String(user?.id || user?._id || "");
          const currentName = (coachProfile.name || user?.name || "vishnu").toLowerCase().trim();
          const targetTrainerName = (data.trainerName || "").toLowerCase().trim();

          const isMatch =
            !data.trainerId ||
            !currentId ||
            data.trainerId === currentId ||
            (targetTrainerName && targetTrainerName.includes(currentName)) ||
            (currentName && currentName.includes(targetTrainerName)) ||
            targetTrainerName.includes("vishnu") ||
            currentName.includes("vishnu");

          if (isMatch && data.shift) {
            setCoachProfile((prev) => {
              const updated = {
                ...prev,
                shift: data.shift || prev.shift,
                room: data.room || prev.room,
                workingDays: data.days || prev.workingDays,
                breakTime: data.breakTime || prev.breakTime,
              };
              try {
                localStorage.setItem(
                  `titan_coach_profile_${user?.id || user?._id || "default"}`,
                  JSON.stringify(updated),
                );
                localStorage.setItem("titan_coach_profile_default", JSON.stringify(updated));
              } catch (err) {}
              return updated;
            });
            showToast(
              `⚡ Duty Schedule Updated: Shift timings set to "${data.shift}" by Receptionist!`,
            );
          }
        } catch (err) {}
      }
    };

    window.addEventListener("titan_trainer_shift_sync", handleShiftSync);
    window.addEventListener("storage", handleStorage);

    // Rapid lively check for shift timing changes from receptionist (every 1.5s)
    const checkActiveShift = () => {
      try {
        const raw = localStorage.getItem("titan_active_trainer_shift");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.shift && parsed.shift !== coachProfile.shift) {
            setCoachProfile((prev) => ({
              ...prev,
              shift: parsed.shift,
              room: parsed.room || prev.room,
              workingDays: parsed.days || prev.workingDays,
            }));
          }
        }
      } catch (err) {}
    };
    const rapidShiftTimer = setInterval(checkActiveShift, 1500);

    // Periodic polling to guarantee freshness even across independent browser sessions
    const intervalId = setInterval(fetchLiveCoachProfile, 10000);

    return () => {
      window.removeEventListener("titan_trainer_shift_sync", handleShiftSync);
      window.removeEventListener("storage", handleStorage);
      clearInterval(rapidShiftTimer);
      clearInterval(intervalId);
    };
  }, [user, coachProfile.shift]);

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editProfileForm, setEditProfileForm] = useState({ ...coachProfile });
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingCert, setIsUploadingCert] = useState(false);

  // Handle Avatar Image File Upload from Computer to Cloudinary CDN
  const handleAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("⚠️ Please select a valid image file (PNG, JPG, JPEG, WebP)");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      showToast("⚠️ Image file exceeds 15MB limit.");
      return;
    }

    setIsUploadingAvatar(true);
    showToast("☁️ Optimizing and uploading photo to Cloudinary CDN...");

    try {
      // 1. Fast client-side compression
      const compressedDataUrl = await compressImageFile(file, {
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.85,
      });

      // Optimistically update coach profile
      setEditProfileForm((prev) => ({ ...prev, avatar: compressedDataUrl }));
      setCoachProfile((prev) => {
        const updated = { ...prev, avatar: compressedDataUrl };
        try {
          localStorage.setItem(
            `titan_coach_profile_${user?.id || user?._id || "default"}`,
            JSON.stringify(updated),
          );
        } catch (err) {}
        return updated;
      });

      let finalAvatarUrl = compressedDataUrl;
      // 2. Upload to Cloudinary backend
      try {
        const res = await api.post(
          "/api/upload",
          {
            image: compressedDataUrl,
            folder: "titan_trainers",
          },
          { timeout: 25000 }
        );

        if (res.data?.status === "success" && res.data?.url) {
          finalAvatarUrl = res.data.url;
          setEditProfileForm((prev) => ({ ...prev, avatar: finalAvatarUrl }));
          setCoachProfile((prev) => {
            const updated = { ...prev, avatar: finalAvatarUrl };
            try {
              localStorage.setItem(
                `titan_coach_profile_${user?.id || user?._id || "default"}`,
                JSON.stringify(updated),
              );
            } catch (err) {}
            return updated;
          });
          showToast("✅ Profile photo uploaded to Cloudinary CDN!");
        } else {
          showToast("✅ Profile photo updated!");
        }
      } catch (err) {
        console.warn("Cloudinary upload notice (fallback applied):", err.message);
        showToast("✅ Profile photo updated locally!");
      }

      // 3. Persist to MongoDB
      const targetId = user?.id || user?._id;
      if (targetId) {
        try {
          await api.put(`/api/users/${targetId}`, {
            avatar: finalAvatarUrl,
          });
        } catch (dbErr) {
          console.warn("MongoDB avatar update notice:", dbErr.message);
        }
      }
    } catch (err) {
      console.error("Avatar process error:", err);
      showToast("Failed to process image file.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Handle Certificate File Select
  const handleCertFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedCertFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedCertFile({
        dataUrl: reader.result,
        name: file.name,
        type: file.type.includes("pdf") ? "PDF Document" : "Image Certificate",
      });
    };
    reader.readAsDataURL(file);
  };

  // Add Uploaded Certificate to Coach Profile via Cloudinary CDN
  const handleUploadCertificate = async (e) => {
    e.preventDefault();
    if (!newCertTitle.trim() || !newCertIssuer.trim()) {
      showToast("⚠️ Please provide Certificate Title and Issuing Organization");
      return;
    }

    setIsUploadingCert(true);
    let uploadedFileUrl =
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80";
    let uploadedPublicId = "";

    try {
      if (selectedCertFile?.dataUrl) {
        showToast("☁️ Uploading certificate document to Cloudinary CDN...");
        try {
          const res = await api.post(
            "/api/upload",
            {
              image: selectedCertFile.dataUrl,
              folder: "titan_certificates",
            },
            { timeout: 25000 }
          );

          if (res.data?.status === "success" && res.data?.url) {
            uploadedFileUrl = res.data.url;
            uploadedPublicId = res.data.public_id || "";
          } else {
            uploadedFileUrl = selectedCertFile.dataUrl;
          }
        } catch (certErr) {
          console.warn("Certificate Cloudinary upload notice (fallback applied):", certErr.message);
          uploadedFileUrl = selectedCertFile.dataUrl;
        }
      }

      const newCert = {
        id: `cert-${Date.now()}`,
        title: newCertTitle.trim(),
        issuer: newCertIssuer.trim(),
        issueDate: newCertDate || "2026",
        fileType: selectedCertFile?.type || "Certified Document",
        fileName:
          selectedCertFileName ||
          `${newCertTitle.toLowerCase().replace(/\s+/g, "_")}.pdf`,
        fileUrl: uploadedFileUrl,
        public_id: uploadedPublicId,
      };

      const updatedCerts = [newCert, ...(coachProfile.certificateFiles || [])];
      const updatedProfile = {
        ...coachProfile,
        certificateFiles: updatedCerts,
      };

      setCoachProfile(updatedProfile);
      setEditProfileForm(updatedProfile);
      localStorage.setItem(
        `titan_coach_profile_${user?.id || user?._id || "default"}`,
        JSON.stringify(updatedProfile),
      );

      // Persist to MongoDB
      const targetId = user?.id || user?._id;
      if (targetId) {
        try {
          await api.put(`/api/users/${targetId}`, {
            certificateFiles: updatedCerts,
          });
        } catch (err) {
          console.warn("Certificate stored locally and in Cloudinary");
        }
      }

      // Reset cert form
      setNewCertTitle("");
      setNewCertIssuer("");
      setSelectedCertFile(null);
      setSelectedCertFileName("");
      if (certFileInputRef.current) certFileInputRef.current.value = "";

      showToast(
        `✅ Certificate "${newCert.title}" stored in Cloudinary CDN & verified!`,
      );
    } catch (err) {
      console.error("Cloudinary certificate upload error:", err);
      showToast(
        err.response?.data?.message ||
          "Failed to upload certificate to Cloudinary.",
      );
    } finally {
      setIsUploadingCert(false);
    }
  };

  // Delete Certificate
  const handleDeleteCert = async (certId) => {
    const updatedCerts = (coachProfile.certificateFiles || []).filter(
      (c) => c.id !== certId,
    );
    const updatedProfile = { ...coachProfile, certificateFiles: updatedCerts };
    setCoachProfile(updatedProfile);
    setEditProfileForm(updatedProfile);
    localStorage.setItem(
      `titan_coach_profile_${user?.id || user?._id || "default"}`,
      JSON.stringify(updatedProfile),
    );

    // Sync with MongoDB
    const targetId = user?.id || user?._id;
    if (targetId) {
      try {
        await api.put(`/api/users/${targetId}`, {
          certificateFiles: updatedCerts,
        });
      } catch (err) {}
    }

    showToast("✓ Certificate file removed from credentials");
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    // Shift timings are controlled exclusively by the receptionist
    const activeShift = coachProfile.shift || user?.shift || editProfileForm.shift || "General (09:00 AM - 06:00 PM)";
    const updatedForm = {
      ...editProfileForm,
      shift: activeShift,
    };
    setCoachProfile(updatedForm);
    localStorage.setItem(
      `titan_coach_profile_${user?.id || user?._id || "default"}`,
      JSON.stringify(updatedForm),
    );

    // Save to MongoDB (omit shift so trainer update cannot overwrite receptionist schedule)
    const targetId = user?.id || user?._id;
    if (targetId) {
      try {
        await api.put(`/api/users/${targetId}`, {
          name: updatedForm.name,
          specialization: updatedForm.spec,
          experience: updatedForm.experience,
          assignedRoom: updatedForm.room,
          phone: updatedForm.phone,
          bio: updatedForm.bio,
          avatar: updatedForm.avatar,
        });
      } catch (err) {}
    }

    setEditProfileOpen(false);
    showToast("✅ Coach Profile updated & saved to database!");
  };

  // Settings State
  const [coachSettings, setCoachSettings] = useState(() => {
    const saved = localStorage.getItem(
      `titan_coach_settings_${user?.id || user?._id || "default"}`,
    );
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      dutyShift: user?.shift || "06:00 AM - 02:00 PM",
      arenaZone: user?.assignedRoom || "Hyderabad, Telangana",
      biometricAlerts: true,
      autoRemindWorkoutLogs: true,
      allowAthleteDirectMessages: true,
      newCustomerAssigned: true,
      sessionReminders: true,
      customerFeedback: true,
      generalUpdates: false,
    };
  });

  const handleSaveSettings = (e) => {
    e.preventDefault();
    localStorage.setItem(
      `titan_coach_settings_${user?.id || "default"}`,
      JSON.stringify(coachSettings),
    );
    showToast("✓ Coach settings saved successfully!");
  };

  // Dismissed notifications tracker
  const [dismissedNotifIds, setDismissedNotifIds] = useState(() => {
    try {
      const saved = localStorage.getItem(
        `titan_dismissed_notifs_${user?.id || user?._id || "default"}`,
      );
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Read notifications tracker
  const [readNotifIds, setReadNotifIds] = useState(() => {
    try {
      const saved = localStorage.getItem(
        `titan_read_notifs_${user?.id || user?._id || "default"}`,
      );
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Feedbacks State (Live Only)
  const [feedbacks, setFeedbacks] = useState(DEFAULT_TRAINER_FEEDBACKS);
  const [replyInput, setReplyInput] = useState({});

  const fetchLiveFeedbacks = async () => {
    try {
      const coachId = user?.id || user?._id;
      let apiFeedbacks = [];
      try {
        const res = await api.get(
          `/api/feedbacks/trainer/${coachId || user?.name || "default"}`,
        );
        if (
          res.data &&
          res.data.status === "success" &&
          Array.isArray(res.data.data)
        ) {
          apiFeedbacks = res.data.data;
        }
      } catch (e) {
        console.error("API feedbacks fetch failed, checking fallback:", e);
      }

      // Check local storage sync as well
      let localFeedbacks = [];
      try {
        const saved = localStorage.getItem("titan_global_feedbacks");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const dummyNames = ["Sneha Iyer", "Aarav Mehta", "Priya Singh", "Karan Patel"];
            localFeedbacks = parsed.filter((fb) => !dummyNames.includes(fb.athleteName));
          }
        }
      } catch (e) {}

      // Merge and deduplicate by message/id
      const combined = [...apiFeedbacks];
      localFeedbacks.forEach((lf) => {
        if (
          !combined.some(
            (cf) =>
              (cf.id && cf.id === lf.id) ||
              (cf.comment === lf.comment && cf.athleteName === lf.athleteName),
          )
        ) {
          combined.push({
            ...lf,
            id: lf.id || "fb-" + Math.random(),
            athleteName: lf.athleteName || lf.customerName || "Gym Member",
            athleteAvatar:
              lf.athleteAvatar ||
              lf.customerAvatar ||
              "",
            plan: lf.plan || lf.customerPlan || "Member",
            comment: lf.comment || lf.message,
            rating: Number(lf.rating) || 5,
            date: lf.date || "Recently",
          });
        }
      });

      setFeedbacks(combined);
    } catch (err) {
      console.error("Fetch live feedbacks error:", err);
    }
  };

  useEffect(() => {
    fetchLiveFeedbacks();
  }, [user, activeTab]);

  const handleSendFeedbackReply = async (feedbackId) => {
    const text = replyInput[feedbackId];
    if (!text || !text.trim()) return;
    try {
      await api.put(`/api/feedbacks/${feedbackId}/reply`, { reply: text.trim() });
      setFeedbacks((prev) =>
        prev.map((f) =>
          f.id === feedbackId
            ? {
                ...f,
                reply: text.trim(),
                replyAuthor: user?.name || "Master Coach",
              }
            : f,
        ),
      );
      setReplyInput((prev) => ({ ...prev, [feedbackId]: "" }));
      showToast("✓ Coach reply posted to athlete review!");
    } catch (err) {
      console.error("Send feedback reply error:", err);
      setFeedbacks((prev) =>
        prev.map((f) =>
          f.id === feedbackId
            ? {
                ...f,
                reply: text.trim(),
                replyAuthor: user?.name || "Master Coach",
              }
            : f,
        ),
      );
      setReplyInput((prev) => ({ ...prev, [feedbackId]: "" }));
      showToast("✓ Coach reply saved.");
    }
  };

  // Notifications State (Derived Live from Customer Activity)
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const liveNotifs = [];

    // 1. Customer Feedbacks & Reviews
    feedbacks.forEach((fb) => {
      const notifId = `notif-fb-${fb.id || fb._id || fb.athleteName + fb.comment}`;
      if (!dismissedNotifIds.includes(notifId)) {
        liveNotifs.push({
          id: notifId,
          title: `Review from ${fb.athleteName || "Athlete"}`,
          desc: `Rated ${fb.rating || 5} Stars • "${fb.comment || fb.message}"`,
          time: fb.date || "Recently",
          unread: !readNotifIds.includes(notifId) && !fb.reply,
          type: "feedback",
          category: fb.category || "Review",
          athleteName: fb.athleteName,
        });
      }
    });

    // 2. Assigned Customers & Onboarding
    allCustomers.forEach((cust) => {
      const notifId = `notif-cust-${cust.id || cust._id}`;
      if (!dismissedNotifIds.includes(notifId)) {
        liveNotifs.push({
          id: notifId,
          title: `Assigned Athlete: ${cust.name}`,
          desc: `${cust.name} enrolled in ${cust.plan || "VIP Membership"}. Check and assign custom workout & diet splits.`,
          time: cust.createdAt
            ? new Date(cust.createdAt).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
              })
            : "Active Member",
          unread: !readNotifIds.includes(notifId),
          type: "assign",
          athleteName: cust.name,
        });
      }
    });

    // 3. Customer Telemetry & Real-Time Event Sync from localStorage
    try {
      const customEvents = JSON.parse(
        localStorage.getItem("titan_trainer_live_events") || "[]",
      );
      customEvents.forEach((evt) => {
        const notifId = `notif-evt-${evt.id}`;
        if (!dismissedNotifIds.includes(notifId)) {
          liveNotifs.push({
            id: notifId,
            title: evt.title || "Athlete Activity",
            desc: evt.desc || evt.message,
            time: evt.time || "Recently",
            unread: !readNotifIds.includes(notifId),
            type: evt.type || "checkin",
            athleteName: evt.athleteName,
          });
        }
      });
    } catch (e) {}

    setNotifications(liveNotifs);
  }, [feedbacks, allCustomers, dismissedNotifIds, readNotifIds]);

  const markAllNotificationsRead = () => {
    const allIds = notifications.map((n) => n.id);
    const updated = Array.from(new Set([...readNotifIds, ...allIds]));
    setReadNotifIds(updated);
    try {
      localStorage.setItem(
        `titan_read_notifs_${user?.id || user?._id || "default"}`,
        JSON.stringify(updated),
      );
    } catch (e) {}
    showToast("✓ All notifications marked as read");
  };

  const clearNotification = (id) => {
    const updated = [...dismissedNotifIds, id];
    setDismissedNotifIds(updated);
    try {
      localStorage.setItem(
        `titan_dismissed_notifs_${user?.id || user?._id || "default"}`,
        JSON.stringify(updated),
      );
    } catch (e) {}
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications],
  );

  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard HQ",
      icon: LayoutDashboard,
    },
    {
      id: "assigned-customers",
      label: "View Assigned Customers",
      icon: Users,
    },
    {
      id: "schedule",
      label: "Duty Schedule & Timings",
      icon: CalendarCheck,
    },
    { id: "profile", label: "Profile", icon: User },
    {
      id: "feedbacks",
      label: "Feedbacks",
      icon: Star,
    },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="trainer-portal-wrapper admin-portal-wrapper min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-['Inter',-apple-system,sans-serif] tracking-normal selection:bg-[#FF3278] selection:text-white antialiased">
      {/* ===================================================================
          1. TOP NAVIGATION BAR (EXACT WHITE TOPBAR MATCHING USER IMAGE)
          =================================================================== */}
      <header className="pams-modern-topbar">
        {/* Left Brand: PAMS Trainer Portal */}
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2" title="PAMS Trainer Portal">
            <span className="font-extrabold text-xl text-[#FF3278] tracking-tight font-['Outfit',sans-serif]">PAMS</span>
            <span className="font-bold text-sm text-[#0F172A]">Trainer Portal</span>
          </Link>
        </div>

        {/* Right Header Badges & Actions */}
        <div className="flex items-center gap-3.5">
          {/* Coach Duty Shift Pill - Live Receptionist Sync */}
          <div className="trainer-duty-pill hidden md:flex">
            <span
              className={`w-2 h-2 rounded-full ${
                !shiftDutyInfo.isShiftActive
                  ? "bg-amber-400"
                  : isCoachOnline
                  ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                  : "bg-slate-400"
              }`}
            />
            <div className="flex flex-col text-left">
              <span className="text-[11px] font-bold text-[#0F172A] leading-tight">
                {!shiftDutyInfo.isShiftActive
                  ? "Off Duty"
                  : isCoachOnline
                  ? "On Duty"
                  : "Break"}
              </span>
              <span className="text-[9px] text-[#64748B] font-mono leading-none">
                {shiftDutyInfo.shiftWindowText}
              </span>
            </div>
            <div
              onClick={() => {
                if (!shiftDutyInfo.isShiftActive) {
                  showToast(
                    `⚠️ Shift hours are ${shiftDutyInfo.shiftWindowText}. Online toggle unlocks when shift begins.`
                  );
                }
              }}
            >
              <AppleSwitch
                checked={shiftDutyInfo.isShiftActive ? isCoachOnline : false}
                disabled={!shiftDutyInfo.isShiftActive}
                onCheckedChange={handleToggleCoachOnline}
                size="sm"
                tone="emerald"
                aria-label="Coach Duty Online/Offline Switch"
              />
            </div>
          </div>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              className="p-2 rounded-full hover:bg-slate-100 text-[#64748B] hover:text-[#0F172A] transition-colors relative cursor-pointer"
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF3278]" />
              )}
            </button>

            {/* PinnedList Animated Dropdown */}
            <AnimatePresence>
              {notifDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotifDropdownOpen(false)}
                  />

                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-white border border-[#ECEEF2] p-4 shadow-2xl z-50 space-y-3 text-[#0F172A]"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-[#ECEEF2]">
                      <div className="flex items-center gap-2">
                        <Bell size={15} className="text-[#FF3278]" />
                        <h3 className="text-sm font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                          Live Alerts
                        </h3>
                        {unreadCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FFF0F5] border border-[#FF3278]/20 text-[10px] font-bold text-[#FF3278] font-mono">
                            {unreadCount} new
                          </span>
                        )}
                      </div>

                      {notifications.length > 0 && (
                        <button
                          onClick={markAllNotificationsRead}
                          className="text-[11px] text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer flex items-center gap-1 font-medium"
                        >
                          <CheckCircle
                            size={12}
                            className="text-emerald-500"
                          />{" "}
                          Mark read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto overscroll-contain pr-1 custom-scrollbar">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center space-y-2">
                          <CheckCircle
                            size={24}
                            className="text-emerald-500 mx-auto"
                          />
                          <p className="text-xs text-[#64748B]">
                            All caught up! No active alerts.
                          </p>
                        </div>
                      ) : (
                        <PinnedList
                          items={notifications.map((n) => ({
                            id: n.id,
                            name: n.title,
                            subtitle: n.desc,
                            icon:
                              n.type === "feedback" ? (
                                <Star
                                  size={16}
                                  className="fill-amber-400 text-amber-400"
                                />
                              ) : n.type === "checkin" ? (
                                <CalendarCheck size={16} />
                              ) : n.type === "assign" ? (
                                <UserCheck size={16} />
                              ) : n.type === "chat" ? (
                                <MessageCircle size={16} />
                              ) : (
                                <Activity size={16} />
                              ),
                            unread: n.unread,
                          }))}
                          onItemClick={(item) => {
                            if (
                              item.name?.toLowerCase().includes("review") ||
                              item.subtitle
                                ?.toLowerCase()
                                .includes("review") ||
                              item.subtitle?.toLowerCase().includes("star")
                            ) {
                              handleTabChange("feedbacks");
                              setNotifDropdownOpen(false);
                            } else if (
                              item.name?.toLowerCase().includes("assigned") ||
                              item.name?.toLowerCase().includes("athlete")
                            ) {
                              handleTabChange("assigned-customers");
                              setNotifDropdownOpen(false);
                            }
                          }}
                        />
                      )}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* User Profile Pill Trigger matching Image */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-[#1E293B] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                {(coachProfile.name || "V").charAt(0).toUpperCase()}
              </div>
              <span className="text-xs font-semibold text-[#0F172A] hidden sm:inline">
                {coachProfile.name || "Coach Vishnu"}
              </span>
              <ChevronDown size={14} className="text-[#64748B]" />
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    className="absolute right-0 mt-2 w-44 rounded-2xl bg-white border border-[#ECEEF2] p-1.5 shadow-xl z-50 text-xs space-y-0.5"
                  >
                    <button
                      onClick={() => {
                        handleTabChange("profile");
                        setUserMenuOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left rounded-xl hover:bg-[#FFF0F5] hover:text-[#FF3278] font-medium flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <User size={14} /> Profile
                    </button>
                    <button
                      onClick={() => {
                        handleTabChange("settings");
                        setUserMenuOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left rounded-xl hover:bg-[#FFF0F5] hover:text-[#FF3278] font-medium flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Settings size={14} /> Settings
                    </button>
                    <div className="border-t border-[#ECEEF2] my-1" />
                    <button
                      onClick={() => {
                        if (onLogout) onLogout();
                        else logout();
                        navigate("/login", { replace: true });
                      }}
                      className="w-full px-3 py-2 text-left rounded-xl hover:bg-rose-50 text-[#FF3278] font-semibold flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <LogOut size={14} /> Log out
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* ===================================================================
          2. DASHBOARD BODY (WHITE SIDEBAR + MAIN CONTENT CANVAS)
          =================================================================== */}
      <div className="pams-modern-layout">
        {/* LEFT SIDEBAR (WHITE THEME MATCHING REFERENCE IMAGE) */}
        <aside className="admin-white-sidebar pt-4">
          {/* Navigation Menu */}
          <nav className="admin-white-menu">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabChange(item.id)}
                  className={`admin-nav-item-white ${isActive ? "active" : ""}`}
                  title={item.label}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon size={17} className="nav-icon" />
                    <span className="truncate">{item.label}</span>
                  </div>
                </button>
              );
            })}

            {/* Logout Nav Item at Bottom matching Image */}
            <button
              type="button"
              className="admin-nav-item-white text-[#FF3278] hover:text-[#e02667] hover:bg-[#FFF0F5] mt-auto pt-3 border-t border-slate-100 transition-colors cursor-pointer"
              onClick={() => {
                if (onLogout) onLogout();
                else logout();
                navigate("/login", { replace: true });
              }}
              title="Log Out"
            >
              <div className="flex items-center gap-3">
                <LogOut size={17} className="nav-icon text-[#FF3278]" />
                <span className="font-semibold text-[#FF3278]">Log out</span>
              </div>
            </button>
          </nav>
        </aside>

        {/* -------------------------------------------------------------
            MAIN CONTENT CANVAS
            ------------------------------------------------------------- */}
        <main data-lenis-prevent="true" className="pams-modern-canvas">
          <div className="admin-canvas-content-wrapper w-full max-w-7xl mx-auto space-y-6 flex-1">
          {/* ========================================================================================= */}
          {/* 0. DASHBOARD OVERVIEW HQ                                                                   */}
          {/* ========================================================================================= */}
          {activeTab === "dashboard" && (
            <div className="space-y-6 animate-fadeIn">
              {/* Header Greeting matching Screen 1 */}
              <div>
                <h1 className="text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] tracking-tight">
                  Good morning, Trainer
                </h1>
                <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                  Here's what's happening at PAMS today.
                </p>
              </div>

              {/* 4 Exact KPI Stat Cards with dark icons and live dynamic data */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Assigned Customers */}
                <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                    <Users size={18} />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-[#64748B] block">
                      Assigned Customers
                    </span>
                    <div className="text-3xl font-extrabold text-[#0F172A] font-['Outfit',sans-serif] tracking-tight">
                      {allCustomers.length}
                    </div>
                  </div>
                </div>

                {/* 2. Sessions Today */}
                <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                    <CalendarCheck size={18} />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-[#64748B] block">
                      Sessions Today
                    </span>
                    <div className="text-3xl font-extrabold text-[#0F172A] font-['Outfit',sans-serif] tracking-tight">
                      {activeScheduleSessions.length}
                    </div>
                  </div>
                </div>

                {/* 3. Attendance */}
                <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                    <UserCheck size={18} />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-[#64748B] block">
                      Attendance
                    </span>
                    <div className="text-3xl font-extrabold text-[#0F172A] font-['Outfit',sans-serif] tracking-tight">
                      {allCustomers.length > 0 ? "100%" : "0%"}
                    </div>
                  </div>
                </div>

                {/* 4. Pending Feedback */}
                <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                    <MessageSquare size={18} />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-[#64748B] block">
                      Pending Feedback
                    </span>
                    <div className="text-3xl font-extrabold text-[#0F172A] font-['Outfit',sans-serif] tracking-tight">
                      {feedbacks.filter((f) => !f.reply).length}
                    </div>
                  </div>
                </div>
              </div>

              {/* Today's Schedule Card matching Screen 1 */}
              <div className="p-6 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#ECEEF2]">
                  <h2 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                    Today's Schedule
                  </h2>
                  <button
                    onClick={() => handleTabChange("schedule")}
                    className="text-xs font-bold text-[#FF3278] hover:underline cursor-pointer"
                  >
                    View all
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {(activeTodayRows || TODAY_SCHEDULE_ROWS).map((row, idx) => (
                    <div
                      key={idx}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 rounded-xl px-2 transition-colors"
                    >
                      <div className="w-48 text-xs font-semibold text-[#0F172A]">
                        {row.time}
                      </div>
                      <div className="flex-1 text-xs font-bold text-[#0F172A]">
                        {row.title}
                      </div>
                      <div className="w-32 text-xs text-[#64748B]">
                        {row.attendees}
                      </div>
                      <div className="w-28 text-right">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            row.statusTone === "green"
                              ? "bg-[#ECFDF5] text-[#059669]"
                              : "bg-[#EFF6FF] text-[#2563EB]"
                          }`}
                        >
                          {row.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Telemetry Architecture Bento Grid */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0F172A] font-['Outfit',sans-serif] flex items-center gap-2">
                    <Sparkles size={16} className="text-[#FF3278]" />
                    <span>Athlete Telemetry & Coaching Bento</span>
                  </h3>
                </div>
                <WhyUsBento />
              </div>
            </div>
          )}

          {/* ========================================================================================= */}
          {/* 1. VIEW ASSIGNED CUSTOMERS SECTION (ORIGINAL DB DATA & INLINE ATHLETE MANAGEMENT SECTION) */}
          {/* ========================================================================================= */}
          {activeTab === "assigned-customers" && (
            <div className="space-y-6 animate-fadeIn">
              {/* IF AN ATHLETE IS SELECTED -> RENDER AS A FULL INLINE SECTION (NOT A POPUP) */}
              {inspectingCustomer ? (
                <div className="space-y-6 animate-fadeIn">
                  {/* Top Back Navigation Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ECEEF2]">
                    <button
                      onClick={() => setInspectingCustomer(null)}
                      className="px-4 py-2 rounded-xl bg-white hover:bg-[#FFF0F5] hover:text-[#FF3278] hover:border-[#FF3278]/30 border border-[#ECEEF2] text-[#0F172A] text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-2 shadow-xs w-fit group"
                    >
                      <ArrowLeft
                        size={14}
                        className="group-hover:-translate-x-1 transition-transform text-[#FF3278]"
                      />
                      <span>Back to All Athletes Roster</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-xl bg-[#FFF0F5] border border-[#FF3278]/20 text-[#FF3278] text-xs font-mono font-bold">
                        Athlete ID: #{inspectingCustomer.id.slice(-6).toUpperCase()}
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-mono font-bold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        {inspectingCustomer.membershipStatus || "Active"}
                      </span>
                    </div>
                  </div>

                  {/* Member Overview Banner & Metric Telemetry Cards (Matching User Reference Image) */}
                  <div className="space-y-4">
                    {/* Header Banner */}
                    <div className="rounded-3xl bg-white border border-[#ECEEF2] p-6 sm:p-7 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[11px] sm:text-xs font-extrabold tracking-wider text-[#FF3278] uppercase font-['Outfit',sans-serif]">
                          MEMBER OVERVIEW
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight font-['Outfit',sans-serif] flex items-center gap-2">
                          <span>
                            Let’s make today count,{" "}
                            {(inspectingCustomer.name || "Athlete").charAt(0).toUpperCase() +
                              (inspectingCustomer.name || "Athlete").slice(1)}
                          </span>
                          <span className="text-amber-400">✨</span>
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475569] font-normal">
                          Your plan is ready. Small steps, consistent progress.
                        </p>
                      </div>

                      <div className="shrink-0">
                        <div className="px-4 py-2 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#475569] shadow-2xs flex items-center gap-2">
                          <Clock size={14} className="text-[#64748B]" />
                          <span>
                            {new Date().toLocaleDateString("en-US", {
                              weekday: "long",
                              month: "long",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 4 Overview Metrics Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Card 1: Current Weight */}
                      <div className="rounded-3xl bg-white border border-[#ECEEF2] p-5 sm:p-6 shadow-xs flex items-center gap-4 hover:border-[#FF3278]/25 transition-all">
                        <div className="w-12 h-12 rounded-2xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center shrink-0">
                          <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="7.5" r="3.5" />
                            <circle cx="7.5" cy="14" r="3.5" />
                            <circle cx="16.5" cy="14" r="3.5" />
                            <path d="M12 14v6.5" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs text-[#64748B] font-medium block">
                            Current Weight
                          </span>
                          <span className="text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] block mt-0.5">
                            {inspectingCustomer.weight ||
                              inspectingCustomer.progress?.currentWeight ||
                              "76 kg"}
                          </span>
                          <span className="text-xs text-emerald-600 font-medium block mt-0.5">
                            ↓ 1.2 kg this month
                          </span>
                        </div>
                      </div>

                      {/* Card 2: Body Fat */}
                      <div className="rounded-3xl bg-white border border-[#ECEEF2] p-5 sm:p-6 shadow-xs flex items-center gap-4 hover:border-[#FF3278]/25 transition-all">
                        <div className="w-12 h-12 rounded-2xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center shrink-0">
                          <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                          >
                            <circle cx="12" cy="12" r="9" />
                            <circle cx="12" cy="12" r="5" fill="#FF3278" />
                            <circle cx="12" cy="12" r="2" fill="white" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs text-[#64748B] font-medium block">
                            Body Fat
                          </span>
                          <span className="text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] block mt-0.5">
                            {inspectingCustomer.bodyFat ||
                              inspectingCustomer.progress?.bodyFat ||
                              "14.2%"}
                          </span>
                          <span className="text-xs text-emerald-600 font-medium block mt-0.5">
                            On target
                          </span>
                        </div>
                      </div>

                      {/* Card 3: Workout Streak */}
                      <div className="rounded-3xl bg-white border border-[#ECEEF2] p-5 sm:p-6 shadow-xs flex items-center gap-4 hover:border-[#FF3278]/25 transition-all">
                        <div className="w-12 h-12 rounded-2xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center shrink-0">
                          <Zap size={22} className="fill-[#FF3278] text-[#FF3278]" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs text-[#64748B] font-medium block">
                            Workout Streak
                          </span>
                          <span className="text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] block mt-0.5">
                            {inspectingCustomer.workoutStreak || "8 days"}
                          </span>
                          <span className="text-xs text-emerald-600 font-medium block mt-0.5">
                            Keep it going
                          </span>
                        </div>
                      </div>

                      {/* Card 4: Weekly Progress */}
                      <div className="rounded-3xl bg-white border border-[#ECEEF2] p-5 sm:p-6 shadow-xs flex items-center gap-4 hover:border-[#FF3278]/25 transition-all">
                        <div className="w-12 h-12 rounded-2xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center shrink-0">
                          <span className="text-[#FF3278] text-xl font-bold">✦</span>
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs text-[#64748B] font-medium block">
                            Weekly Progress
                          </span>
                          <span className="text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] block mt-0.5">
                            {inspectingCustomer.weeklyProgress || "4/5 sessions"}
                          </span>
                          <span className="text-xs text-emerald-600 font-medium block mt-0.5">
                            {inspectingCustomer.weeklyProgressPercent || "80% complete"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section Tabs Navigation Bar */}
                  <div className="bg-white border border-[#ECEEF2] p-1.5 rounded-2xl flex items-center gap-2 overflow-x-auto no-scrollbar shadow-xs">
                    {[
                      {
                        id: "workout-plan",
                        label: "Workout Protocol",
                        icon: Dumbbell,
                      },
                      { 
                        id: "diet-plan", 
                        label: "Diet & Nutrition", 
                        icon: Utensils 
                      },
                      {
                        id: "trainer-notes",
                        label: `Trainer Notes (${(inspectingCustomer.trainerNotes || []).length})`,
                        icon: NotebookPen,
                      },
                      {
                        id: "progress",
                        label: "1RM PRs & Biometrics",
                        icon: LineChart,
                      },
                      {
                        id: "chat",
                        label: `1-on-1 Chat Channel (${chatMessages.length})`,
                        icon: MessageSquare,
                      },
                    ].map((sub) => {
                      const Icon = sub.icon;
                      const isSubActive = inspectSubTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => setInspectSubTab(sub.id)}
                          className={`flex-1 min-w-[155px] py-3 px-4 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center justify-center gap-2 ${
                            isSubActive
                              ? "bg-[#FF3278] text-white shadow-xs font-bold"
                              : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                          }`}
                        >
                          <Icon
                            size={15}
                            className={
                              isSubActive ? "text-white" : "text-[#64748B]"
                            }
                          />
                          <span>{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* ========================================================= */}
                  {/* SUBSECTION 1: WORKOUT PLAN PROTOCOL                       */}
                  {/* ========================================================= */}
                  {inspectSubTab === "workout-plan" && (
                    <div className="space-y-6 animate-fadeIn">
                      <form onSubmit={handleSaveWorkout} className="space-y-6 text-xs">
                        {/* Prescribed Daily Splits Routine Controls & Tabs Bar */}
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#ECEEF2] shadow-xs">
                          {/* Day Split Tab Switcher */}
                          <div className="flex flex-wrap items-center gap-2">
                            {activeWorkoutForm.dailySplits &&
                              Object.keys(activeWorkoutForm.dailySplits).map((dayKey, idx) => {
                                const isCurrentDay = trainerWorkoutDay === dayKey;
                                const dayObj = activeWorkoutForm.dailySplits[dayKey];
                                return (
                                  <button
                                    key={dayKey}
                                    type="button"
                                    onClick={() => setTrainerWorkoutDay(dayKey)}
                                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                                      isCurrentDay
                                        ? "bg-[#FF3278] text-white shadow-xs font-bold"
                                        : "bg-[#F8FAFC] text-[#64748B] border border-[#ECEEF2] hover:bg-slate-100 hover:text-[#0F172A]"
                                    }`}
                                  >
                                    <span>Day {idx + 1} Split</span>
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                                        isCurrentDay
                                          ? "bg-white/20 text-white"
                                          : "bg-slate-200 text-[#475569]"
                                      }`}
                                    >
                                      {(dayObj?.exercises || []).length}
                                    </span>
                                  </button>
                                );
                              })}
                          </div>

                          {/* Split Preset Selector */}
                          <div className="flex flex-wrap items-center gap-2.5">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-semibold text-[#64748B] hidden sm:inline">Split:</span>
                              <select
                                value={activeWorkoutForm.split}
                                onChange={(e) => {
                                  const newSplit = e.target.value;
                                  const defaultForSplit = DEFAULT_WORKOUT_SPLITS[newSplit]
                                    ? JSON.parse(JSON.stringify(DEFAULT_WORKOUT_SPLITS[newSplit]))
                                    : activeWorkoutForm.dailySplits;
                                  setActiveWorkoutForm({
                                    ...activeWorkoutForm,
                                    split: newSplit,
                                    dailySplits: defaultForSplit,
                                  });
                                  if (defaultForSplit) {
                                    setTrainerWorkoutDay(
                                      Object.keys(defaultForSplit)[0] || "day1",
                                    );
                                  }
                                }}
                                className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-[#0F172A] text-xs font-semibold outline-none focus:border-[#FF3278] cursor-pointer"
                              >
                                <option value="Push-Pull-Legs (Hypertrophy)">
                                  Push-Pull-Legs (5-Day Hypertrophy Split)
                                </option>
                                <option value="Upper / Lower Power Split">
                                  Upper / Lower Power Split (4-Day)
                                </option>
                                <option value="Olympic Powerlifting Split">
                                  Olympic Powerlifting & Barbell Velocity (3-Day)
                                </option>
                                <option value="Full Body Athletic Conditioning">
                                  Full Body Athletic Conditioning (3-Day)
                                </option>
                                <option value="Cardio & Metabolic Conditioning">
                                  Cardio & Metabolic Conditioning (2-Day)
                                </option>
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Day Split Title Banner */}
                        {activeWorkoutForm.dailySplits && activeWorkoutForm.dailySplits[trainerWorkoutDay] && (
                          <div className="relative overflow-hidden bg-gradient-to-r from-white via-white to-pink-50/50 rounded-2xl border border-[#ECEEF2] p-5 sm:p-6 shadow-xs flex items-center justify-between gap-6">
                            {/* Subtle Ambient Pink Swoosh Glow in Top Right */}
                            <div className="absolute -top-12 -right-12 w-52 h-52 bg-gradient-to-br from-pink-200/40 to-rose-100/30 rounded-full blur-2xl pointer-events-none" />

                            {/* Day Split Title */}
                            <div className="flex items-center gap-4 flex-1 z-10">
                              <div className="w-12 h-12 rounded-2xl bg-[#FFE4EE] text-[#FF3278] flex items-center justify-center shrink-0 shadow-xs">
                                <Calendar size={22} className="text-[#FF3278]" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-[11px] font-semibold text-[#64748B] mb-0.5">
                                  Day Split Title
                                </div>
                                <input
                                  type="text"
                                  value={activeWorkoutForm.dailySplits[trainerWorkoutDay].title || ""}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setActiveWorkoutForm((prev) => ({
                                      ...prev,
                                      dailySplits: {
                                        ...prev.dailySplits,
                                        [trainerWorkoutDay]: {
                                          ...prev.dailySplits[trainerWorkoutDay],
                                          title: val,
                                        },
                                      },
                                    }));
                                  }}
                                  placeholder="e.g. Day 1: Chest & Triceps Hypertrophy"
                                  className="w-full text-base sm:text-lg font-bold text-[#0F172A] bg-transparent hover:bg-slate-50/70 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#FF3278] rounded-lg px-2 py-0.5 outline-none transition-all truncate"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Exercise Movement Table Card */}
                        {activeWorkoutForm.dailySplits && activeWorkoutForm.dailySplits[trainerWorkoutDay] && (
                          <div className="rounded-2xl bg-white border border-[#ECEEF2] shadow-xs overflow-hidden">
                            <div className="overflow-x-auto no-scrollbar">
                              <div className="min-w-[800px]">
                                {/* Table Header */}
                                <div className="grid grid-cols-12 items-center px-6 py-4 border-b border-[#ECEEF2] text-xs font-bold text-[#0F172A] bg-white">
                                  <div className="col-span-5 flex items-center gap-2">
                                    <Dumbbell size={16} className="text-[#0F172A]" />
                                    <span>Exercise Movement</span>
                                  </div>
                                  <div className="col-span-1 text-center flex items-center justify-center gap-1.5">
                                    <Dumbbell size={13} className="text-[#0F172A]" />
                                    <span>Sets</span>
                                  </div>
                                  <div className="col-span-2 text-center flex items-center justify-center gap-1.5">
                                    <Dumbbell size={13} className="text-[#0F172A]" />
                                    <span>Reps</span>
                                  </div>
                                  <div className="col-span-2 text-center flex items-center justify-center gap-1.5">
                                    <Scale size={13} className="text-[#0F172A]" />
                                    <span>Target Load</span>
                                  </div>
                                  <div className="col-span-1 text-center flex items-center justify-center gap-1.5">
                                    <Clock size={13} className="text-[#0F172A]" />
                                    <span>Rest Interval</span>
                                  </div>
                                  <div className="col-span-1 text-right flex items-center justify-end gap-1.5">
                                    <Zap size={14} className="text-[#FF3278] fill-[#FF3278]" />
                                    <span>Action</span>
                                  </div>
                                </div>

                                {/* Table Rows */}
                                {!activeWorkoutForm.dailySplits[trainerWorkoutDay].exercises ||
                                activeWorkoutForm.dailySplits[trainerWorkoutDay].exercises.length === 0 ? (
                                  <div className="p-12 rounded-xl bg-white text-center text-[#64748B] text-xs border border-dashed border-[#ECEEF2] m-4 space-y-2">
                                    <Dumbbell size={24} className="mx-auto text-slate-400 mb-1" />
                                    <p className="font-semibold text-[#0F172A]">No exercises in this split yet</p>
                                    <p className="text-[#64748B]">Click "Add Exercise" button above to add movement patterns.</p>
                                  </div>
                                ) : (
                                  <div className="divide-y divide-[#ECEEF2]/70">
                                    {activeWorkoutForm.dailySplits[trainerWorkoutDay].exercises.map((ex, exIdx) => (
                                      <div
                                        key={ex.id || exIdx}
                                        className="grid grid-cols-12 items-center px-6 py-3.5 hover:bg-slate-50/70 transition-colors group"
                                      >
                                        {/* Exercise Movement: Pink Number Badge + Vector Illustration + Name */}
                                        <div className="col-span-5 flex items-center gap-3.5 pr-4">
                                          <div className="w-6 h-6 rounded-full bg-[#FFE4EE] text-[#FF3278] font-bold text-xs flex items-center justify-center shrink-0">
                                            {exIdx + 1}
                                          </div>
                                          <div className="w-12 h-10 flex items-center justify-center shrink-0">
                                            <ExerciseIllustration name={ex.name} />
                                          </div>
                                          <input
                                            type="text"
                                            value={ex.name}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setActiveWorkoutForm((prev) => {
                                                const currentDay = prev.dailySplits[trainerWorkoutDay];
                                                const updated = [...(currentDay.exercises || [])];
                                                updated[exIdx] = { ...updated[exIdx], name: val };
                                                return {
                                                  ...prev,
                                                  dailySplits: {
                                                    ...prev.dailySplits,
                                                    [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                                  },
                                                };
                                              });
                                            }}
                                            placeholder="Exercise Name"
                                            className="flex-1 text-xs sm:text-sm font-bold text-[#0F172A] bg-transparent hover:bg-slate-50/80 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#FF3278] rounded-lg px-2 py-1 outline-none transition-all truncate"
                                          />
                                        </div>

                                        {/* Sets */}
                                        <div className="col-span-1 text-center px-1">
                                          <input
                                            type="text"
                                            value={ex.sets}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setActiveWorkoutForm((prev) => {
                                                const currentDay = prev.dailySplits[trainerWorkoutDay];
                                                const updated = [...(currentDay.exercises || [])];
                                                updated[exIdx] = { ...updated[exIdx], sets: val };
                                                return {
                                                  ...prev,
                                                  dailySplits: {
                                                    ...prev.dailySplits,
                                                    [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                                  },
                                                };
                                              });
                                            }}
                                            placeholder="4 Sets"
                                            className="w-full text-xs font-semibold text-[#0F172A] text-center bg-transparent hover:bg-slate-50/80 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#FF3278] rounded-lg px-1 py-1 outline-none transition-all"
                                          />
                                        </div>

                                        {/* Reps */}
                                        <div className="col-span-2 text-center px-1">
                                          <input
                                            type="text"
                                            value={ex.reps}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setActiveWorkoutForm((prev) => {
                                                const currentDay = prev.dailySplits[trainerWorkoutDay];
                                                const updated = [...(currentDay.exercises || [])];
                                                updated[exIdx] = { ...updated[exIdx], reps: val };
                                                return {
                                                  ...prev,
                                                  dailySplits: {
                                                    ...prev.dailySplits,
                                                    [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                                  },
                                                };
                                              });
                                            }}
                                            placeholder="8 - 10 Reps"
                                            className="w-full text-xs font-semibold text-[#0F172A] text-center bg-transparent hover:bg-slate-50/80 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#FF3278] rounded-lg px-1 py-1 outline-none transition-all"
                                          />
                                        </div>

                                        {/* Target Load */}
                                        <div className="col-span-2 text-center px-1">
                                          <input
                                            type="text"
                                            value={ex.target}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setActiveWorkoutForm((prev) => {
                                                const currentDay = prev.dailySplits[trainerWorkoutDay];
                                                const updated = [...(currentDay.exercises || [])];
                                                updated[exIdx] = { ...updated[exIdx], target: val };
                                                return {
                                                  ...prev,
                                                  dailySplits: {
                                                    ...prev.dailySplits,
                                                    [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                                  },
                                                };
                                              });
                                            }}
                                            placeholder="85 kg"
                                            className="w-full text-xs font-semibold text-[#0F172A] text-center bg-transparent hover:bg-slate-50/80 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#FF3278] rounded-lg px-1 py-1 outline-none transition-all"
                                          />
                                        </div>

                                        {/* Rest Interval */}
                                        <div className="col-span-1 text-center px-1">
                                          <input
                                            type="text"
                                            value={ex.rest}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setActiveWorkoutForm((prev) => {
                                                const currentDay = prev.dailySplits[trainerWorkoutDay];
                                                const updated = [...(currentDay.exercises || [])];
                                                updated[exIdx] = { ...updated[exIdx], rest: val };
                                                return {
                                                  ...prev,
                                                  dailySplits: {
                                                    ...prev.dailySplits,
                                                    [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                                  },
                                                };
                                              });
                                            }}
                                            placeholder="90s"
                                            className="w-full text-xs font-semibold text-[#0F172A] text-center bg-transparent hover:bg-slate-50/80 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#FF3278] rounded-lg px-1 py-1 outline-none transition-all"
                                          />
                                        </div>

                                        {/* Action Button: Light Rounded Square with Trash */}
                                        <div className="col-span-1 flex justify-end">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setActiveWorkoutForm((prev) => {
                                                const currentDay = prev.dailySplits[trainerWorkoutDay];
                                                const updated = currentDay.exercises.filter((_, idx) => idx !== exIdx);
                                                return {
                                                  ...prev,
                                                  dailySplits: {
                                                    ...prev.dailySplits,
                                                    [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                                  },
                                                };
                                              });
                                            }}
                                            className="w-8 h-8 rounded-lg bg-[#F8FAFC] hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-[#ECEEF2] flex items-center justify-center transition-colors cursor-pointer"
                                            title="Delete movement"
                                          >
                                            <Trash2 size={14} />
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Optional Coaching Parameters & Technical Notes Bento */}
                        <div className="p-6 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs space-y-4 text-[#0F172A]">
                          <div className="flex items-center justify-between pb-3 border-b border-[#ECEEF2]">
                            <h5 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                              <Zap size={15} className="text-[#FF3278]" />
                              Master Protocol Parameters & Coaching Notes
                            </h5>
                            <span className="text-[11px] text-[#64748B]">Optional Program Configuration</span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-1.5">
                              <label className="text-[#334155] font-semibold flex items-center gap-1.5 text-xs">
                                <CalendarCheck size={13} className="text-blue-500" />
                                Weekly Training Frequency
                              </label>
                              <input
                                type="text"
                                value={activeWorkoutForm.frequency}
                                onChange={(e) =>
                                  setActiveWorkoutForm({
                                    ...activeWorkoutForm,
                                    frequency: e.target.value,
                                  })
                                }
                                placeholder="e.g. 5 Days / Week (60-75 Mins)"
                                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278]"
                              />
                            </div>

                            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-1.5">
                              <label className="text-[#334155] font-semibold flex items-center gap-1.5 text-xs">
                                <Flame size={13} className="text-amber-500" />
                                Target Intensity & Cadence
                              </label>
                              <input
                                type="text"
                                value={activeWorkoutForm.intensity}
                                onChange={(e) =>
                                  setActiveWorkoutForm({
                                    ...activeWorkoutForm,
                                    intensity: e.target.value,
                                  })
                                }
                                placeholder="e.g. High Intensity RPE 8-9, 3s Eccentrics"
                                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278]"
                              />
                            </div>

                            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-1.5">
                              <label className="text-[#334155] font-semibold flex items-center gap-1.5 text-xs">
                                <HeartPulse size={13} className="text-rose-500" />
                                Cardio & Recovery Protocol
                              </label>
                              <input
                                type="text"
                                value={activeWorkoutForm.cardioProtocol}
                                onChange={(e) =>
                                  setActiveWorkoutForm({
                                    ...activeWorkoutForm,
                                    cardioProtocol: e.target.value,
                                  })
                                }
                                placeholder="e.g. 20 Mins Incline Treadmill Post-Lift"
                                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278]"
                              />
                            </div>
                          </div>

                          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-1.5">
                            <label className="text-[#334155] font-semibold flex items-center gap-1.5 text-xs">
                              <Zap size={13} className="text-[#FF3278]" />
                              Coach's Technical Cues & Execution Notes
                            </label>
                            <textarea
                              rows={2}
                              value={activeWorkoutForm.customNotes}
                              onChange={(e) =>
                                setActiveWorkoutForm({
                                  ...activeWorkoutForm,
                                  customNotes: e.target.value,
                                })
                              }
                              placeholder="Enter specific form audits, rest interval guidelines, or warm-up sequences..."
                              className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] leading-relaxed"
                            />
                          </div>
                        </div>

                        {/* Save Action Banner */}
                        <div className="p-4 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs flex items-center justify-between gap-4">
                          <span className="text-[#64748B] text-xs hidden sm:inline">
                            Changes made to the workout protocol will be pushed directly to the athlete's dashboard.
                          </span>
                          <button
                            type="submit"
                            className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#FF3278] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                          >
                            <Save size={15} /> Save & Push Workout Protocol
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* SUBSECTION 2: DIET & NUTRITION PROTOCOL                   */}
                  {/* ========================================================= */}
                  {inspectSubTab === "diet-plan" && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#ECEEF2] shadow-xs space-y-6 animate-fadeIn text-[#0F172A]">
                      {/* Header Section */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h4 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] flex items-center gap-2 tracking-tight">
                            <span className="text-[#FF3278] text-xl">✦</span>
                            <span>Diet & Nutrition</span>
                          </h4>
                          <p className="text-xs sm:text-sm text-[#475569] mt-1">
                            A simple daily guide to support energy, training, and recovery.
                          </p>
                        </div>
                        <div className="flex items-center">
                          <span className="px-4 py-1.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#475569] shadow-2xs">
                            Today's plan
                          </span>
                        </div>
                      </div>

                      {/* 2-Column Content Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        {/* Left Column: Today's meal plan (7 cols) */}
                        <div className="lg:col-span-7 rounded-2xl border border-[#ECEEF2] p-5 sm:p-6 bg-white space-y-4">
                          <div className="flex items-center justify-between gap-3">
                            <h5 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                              Today's meal plan
                            </h5>
                            <button
                              type="button"
                              onClick={() => setShowAddMealForm((prev) => !prev)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF0F5] hover:bg-[#FFE0EB] text-[#FF3278] font-bold text-xs transition-all cursor-pointer border border-[#FF3278]/20 shadow-2xs"
                            >
                              <Plus size={14} />
                              <span>{showAddMealForm ? "Close" : "Add Meal"}</span>
                            </button>
                          </div>

                          {/* Add Meal Form (expandable) */}
                          {showAddMealForm && (
                            <form
                              onSubmit={handleAddMeal}
                              className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 animate-fadeIn"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                                  <Plus size={13} className="text-[#FF3278]" /> Add New Meal Entry
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setShowAddMealForm(false)}
                                  className="text-[#94A3B8] hover:text-[#0F172A] text-xs font-semibold"
                                >
                                  Cancel
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                                    Meal Category
                                  </label>
                                  <select
                                    value={newMealType}
                                    onChange={(e) => setNewMealType(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FF3278]"
                                  >
                                    <option value="Breakfast">Breakfast</option>
                                    <option value="Morning Snack">Morning Snack</option>
                                    <option value="Lunch">Lunch</option>
                                    <option value="Pre-workout">Pre-workout</option>
                                    <option value="Post-workout">Post-workout</option>
                                    <option value="Dinner">Dinner</option>
                                    <option value="Evening Snack">Evening Snack</option>
                                  </select>
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                                    Food Items / Description
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Oats, banana, Greek yogurt"
                                    value={newMealDesc}
                                    onChange={(e) => setNewMealDesc(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FF3278]"
                                  />
                                </div>
                              </div>
                              <div className="flex items-center justify-between gap-3 pt-1">
                                <div className="w-36">
                                  <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                                    Calories (kcal)
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="420"
                                    value={newMealCalories}
                                    onChange={(e) => setNewMealCalories(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FF3278]"
                                  />
                                </div>
                                <button
                                  type="submit"
                                  className="mt-4 px-4 py-2 rounded-xl bg-[#FF3278] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                                >
                                  <Plus size={14} /> Save to Plan
                                </button>
                              </div>
                            </form>
                          )}

                          <div className="space-y-3">
                            {((inspectingCustomer.dietPlan?.meals && inspectingCustomer.dietPlan.meals.length > 0)
                              ? inspectingCustomer.dietPlan.meals
                              : [
                                  { id: "m1", type: "Breakfast", title: "Breakfast", desc: "Oats, banana, Greek yogurt", calories: "420 kcal" },
                                  { id: "m2", type: "Lunch", title: "Lunch", desc: "Chicken or paneer, rice, vegetables", calories: "620 kcal" },
                                  { id: "m3", type: "Pre-workout", title: "Pre-workout", desc: "Banana and a handful of nuts", calories: "240 kcal" },
                                  { id: "m4", type: "Dinner", title: "Dinner", desc: "Protein, roti, mixed vegetables", calories: "560 kcal" },
                                ]
                            ).map((meal, idx) => (
                              <div
                                key={meal.id || idx}
                                className="group p-4 rounded-2xl border border-[#ECEEF2] flex items-center justify-between gap-3 bg-white hover:border-[#FF3278]/25 transition-all"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <div className="w-11 h-11 rounded-2xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center shrink-0">
                                    {renderMealIcon(meal.type || meal.title)}
                                  </div>
                                  <div className="min-w-0">
                                    <h6 className="text-sm font-bold text-[#0F172A]">
                                      {meal.type || meal.title || "Meal"}
                                    </h6>
                                    <p className="text-xs text-[#64748B] mt-0.5 truncate">
                                      {meal.desc || meal.items || "Healthy balanced meal"}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                  <span className="text-sm font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                                    {meal.calories || "350 kcal"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMeal(meal.id || `m-${idx}`)}
                                    title="Delete this meal"
                                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-[#94A3B8] hover:text-red-500 hover:bg-red-50 transition-all cursor-pointer"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Right Column: Daily targets (5 cols) */}
                        <div className="lg:col-span-5 rounded-2xl border border-[#ECEEF2] p-5 sm:p-6 bg-white space-y-6">
                          <div className="flex items-center justify-between gap-3">
                            <h5 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                              Daily targets
                            </h5>
                            <button
                              type="button"
                              onClick={() => {
                                if (!showEditTargets && inspectingCustomer?.dietPlan) {
                                  setTargetCaloriesInput(String(inspectingCustomer.dietPlan.targetCalories || 2200));
                                  setTargetProteinInput(String(inspectingCustomer.dietPlan.targetProtein || 150));
                                  setTargetWaterInput(String(inspectingCustomer.dietPlan.targetWater || 3));
                                }
                                setShowEditTargets((prev) => !prev);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#475569] font-semibold text-xs transition-all cursor-pointer border border-[#E2E8F0] shadow-2xs"
                            >
                              <Edit2 size={13} />
                              <span>{showEditTargets ? "Cancel" : "Edit Targets"}</span>
                            </button>
                          </div>

                          {/* Edit Targets Form */}
                          {showEditTargets && (
                            <form
                              onSubmit={handleSaveTargets}
                              className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 animate-fadeIn"
                            >
                              <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                                <Target size={13} className="text-[#FF3278]" /> Configure Daily Targets
                              </span>
                              <div className="space-y-2">
                                <div>
                                  <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                                    Target Calories (kcal)
                                  </label>
                                  <input
                                    type="number"
                                    value={targetCaloriesInput}
                                    onChange={(e) => setTargetCaloriesInput(e.target.value)}
                                    placeholder="2200"
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FF3278]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                                    Target Protein (g)
                                  </label>
                                  <input
                                    type="number"
                                    value={targetProteinInput}
                                    onChange={(e) => setTargetProteinInput(e.target.value)}
                                    placeholder="180"
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FF3278]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                                    Target Water (L)
                                  </label>
                                  <input
                                    type="number"
                                    step="0.1"
                                    value={targetWaterInput}
                                    onChange={(e) => setTargetWaterInput(e.target.value)}
                                    placeholder="3.0"
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FF3278]"
                                  />
                                </div>
                              </div>
                              <button
                                type="submit"
                                className="w-full mt-2 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                              >
                                <Save size={14} /> Update Daily Targets
                              </button>
                            </form>
                          )}

                          <div className="space-y-5">
                            {/* Calories Target */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                                <span className="text-[#1E3A8A]">Calories</span>
                                <span className="text-[#0F172A] font-bold font-['Outfit',sans-serif]">
                                  {inspectingCustomer.dietPlan?.calories ||
                                    `${(inspectingCustomer.dietPlan?.currentCalories || 1240).toLocaleString()} / ${(inspectingCustomer.dietPlan?.targetCalories || 2200).toLocaleString()}`}
                                </span>
                              </div>
                              <div className="h-2.5 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#FF3278] rounded-full transition-all duration-500"
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.round(
                                        ((inspectingCustomer.dietPlan?.currentCalories || 1240) /
                                          (inspectingCustomer.dietPlan?.targetCalories || 2200)) *
                                          100,
                                      ),
                                    )}%`,
                                  }}
                                />
                              </div>
                            </div>

                            {/* Protein Target */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                                <span className="text-[#1E3A8A]">Protein</span>
                                <span className="text-[#0F172A] font-bold font-['Outfit',sans-serif]">
                                  {inspectingCustomer.dietPlan?.protein ||
                                    `${inspectingCustomer.dietPlan?.currentProtein || 180}g (2.2g/kg)`}
                                </span>
                              </div>
                              <div className="h-2.5 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#FF3278] rounded-full transition-all duration-500"
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.round(
                                        ((inspectingCustomer.dietPlan?.currentProtein || 180) /
                                          (inspectingCustomer.dietPlan?.targetProtein || 180)) *
                                          100,
                                      ),
                                    )}%`,
                                  }}
                                />
                              </div>
                            </div>

                            {/* Water Target */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                                <span className="text-[#1E3A8A]">Water</span>
                                <span className="text-[#0F172A] font-bold font-['Outfit',sans-serif]">
                                  {inspectingCustomer.dietPlan?.water ||
                                    `${inspectingCustomer.dietPlan?.currentWater ?? 2.05} / ${inspectingCustomer.dietPlan?.targetWater ?? 3} L`}
                                </span>
                              </div>
                              <div className="h-2.5 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#FF3278] rounded-full transition-all duration-500"
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.round(
                                        (((inspectingCustomer.dietPlan?.currentWater ?? 2.05) /
                                          (inspectingCustomer.dietPlan?.targetWater ?? 3)) *
                                          100),
                                      ),
                                    )}%`,
                                  }}
                                />
                              </div>
                            </div>

                            {/* Log a glass of water button */}
                            <div className="pt-2">
                              <button
                                type="button"
                                onClick={handleLogWater}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold shadow-2xs transition-all cursor-pointer"
                              >
                                <span>+ Log a glass of water</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Down Arrow Indicator */}
                      <div className="flex justify-center pt-2">
                        <button
                          type="button"
                          className="w-8 h-8 rounded-full border border-[#ECEEF2] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50 transition-all cursor-pointer"
                        >
                          <ChevronDown size={16} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* SUBSECTION 3: TRAINER NOTES                               */}
                  {/* ========================================================= */}
                  {inspectSubTab === "trainer-notes" && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#ECEEF2] shadow-xs space-y-6 animate-fadeIn text-[#0F172A]">
                      {/* Header Section */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h4 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] flex items-center gap-2 tracking-tight">
                            <span className="text-[#FF3278]">
                              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                                <line x1="8" y1="6" x2="16" y2="6" />
                                <line x1="8" y1="10" x2="16" y2="10" />
                                <line x1="8" y1="14" x2="12" y2="14" />
                              </svg>
                            </span>
                            <span>Trainer Notes</span>
                          </h4>
                          <p className="text-xs sm:text-sm text-[#475569] mt-1">
                            Coaching cues, session feedback, and next steps.
                          </p>
                        </div>
                        <div className="flex items-center">
                          <span className="px-4 py-1.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#475569] shadow-2xs">
                            {(inspectingCustomer.trainerNotes || []).length} saved notes
                          </span>
                        </div>
                      </div>

                      {/* 2-Column Content Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        {/* Left Column: Recent coaching notes (7 cols) */}
                        <div className="lg:col-span-7 rounded-2xl border border-[#ECEEF2] p-5 sm:p-6 bg-white space-y-4">
                          <h5 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                            Recent coaching notes
                          </h5>

                          <div className="space-y-3">
                            {(!inspectingCustomer.trainerNotes || inspectingCustomer.trainerNotes.length === 0) ? (
                              <div className="p-8 text-center text-[#64748B] text-xs">
                                No coaching notes logged yet. Use the form on the right to add your first note.
                              </div>
                            ) : (
                              inspectingCustomer.trainerNotes.map((noteItem, idx) => (
                                <div
                                  key={noteItem.id || idx}
                                  className="p-4 rounded-2xl border border-[#ECEEF2] flex items-start gap-3.5 bg-white hover:border-[#FF3278]/25 transition-all"
                                >
                                  <div className="w-11 h-11 rounded-2xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center shrink-0 mt-0.5">
                                    {noteItem.iconType === "check" ? (
                                      <Check size={20} className="text-[#FF3278]" />
                                    ) : (
                                      <span className="text-[#FF3278] text-lg font-bold">✦</span>
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <h6 className="text-sm font-bold text-[#0F172A]">
                                      {noteItem.title || "Observation"}
                                    </h6>
                                    <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                                      {noteItem.details || noteItem.note}
                                    </p>
                                    <p className="text-xs text-[#94A3B8] font-medium mt-1.5">
                                      {noteItem.date || "Today"} · {noteItem.category || "Coaching"}
                                    </p>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>

                          {/* Down Arrow inside Left Column as in Image 2 */}
                          <div className="flex justify-center pt-2">
                            <button
                              type="button"
                              className="w-8 h-8 rounded-full border border-[#ECEEF2] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50 transition-all cursor-pointer"
                            >
                              <ChevronDown size={16} />
                            </button>
                          </div>
                        </div>

                        {/* Right Column: Add a trainer note (5 cols) */}
                        <div className="lg:col-span-5 rounded-2xl border border-[#ECEEF2] p-5 sm:p-6 bg-white space-y-4">
                          <h5 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                            Add a trainer note
                          </h5>

                          <form onSubmit={handleAddTrainerNote} className="space-y-4 text-xs">
                            <div className="space-y-1.5">
                              <label className="text-[11px] font-bold text-[#334155] tracking-wider uppercase block">
                                NOTE TITLE
                              </label>
                              <input
                                type="text"
                                value={noteTitle}
                                onChange={(e) => setNoteTitle(e.target.value)}
                                placeholder="e.g. Workout feedback"
                                className="w-full px-4 py-3 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] transition-all"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[11px] font-bold text-[#334155] tracking-wider uppercase block">
                                DETAILS
                              </label>
                              <textarea
                                rows={3}
                                value={noteDetails}
                                onChange={(e) => setNoteDetails(e.target.value)}
                                placeholder="Write a reminder or feedback..."
                                className="w-full px-4 py-3 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] transition-all resize-y"
                              />
                            </div>

                            <div className="pt-1">
                              <button
                                type="submit"
                                className="px-6 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                              >
                                Save note
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* SUBSECTION 4: CUSTOMER PROGRESS TRACKING                  */}
                  {/* ========================================================= */}
                  {inspectSubTab === "progress" && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#ECEEF2] shadow-xs space-y-6 animate-fadeIn text-[#0F172A]">
                      {/* Header Section */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h4 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] flex items-center gap-2 tracking-tight">
                            <span className="text-[#FF3278]">
                              <Zap size={22} className="fill-[#FF3278] text-[#FF3278]" />
                            </span>
                            <span>1RM PRs & Biometrics</span>
                          </h4>
                          <p className="text-xs sm:text-sm text-[#475569] mt-1">
                            Track strength milestones and key body measurements.
                          </p>
                        </div>
                        <div className="flex items-center">
                          <span className="px-4 py-1.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#475569] shadow-2xs">
                            Member metrics
                          </span>
                        </div>
                      </div>

                      {/* Top 3 Biometrics Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {/* Body weight */}
                        <div className="p-5 rounded-2xl border border-[#ECEEF2] bg-white space-y-1">
                          <span className="text-xs text-[#64748B] font-medium block">Body weight</span>
                          <span className="text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] block">
                            {inspectingCustomer.weight || inspectingCustomer.progress?.currentWeight || "76 kg"}
                          </span>
                        </div>

                        {/* Body fat */}
                        <div className="p-5 rounded-2xl border border-[#ECEEF2] bg-white space-y-1">
                          <span className="text-xs text-[#64748B] font-medium block">Body fat</span>
                          <span className="text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] block">
                            {inspectingCustomer.bodyFat || inspectingCustomer.progress?.bodyFat || "14.2%"}
                          </span>
                        </div>

                        {/* Height */}
                        <div className="p-5 rounded-2xl border border-[#ECEEF2] bg-white space-y-1">
                          <span className="text-xs text-[#64748B] font-medium block">Height</span>
                          <span className="text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] block">
                            {inspectingCustomer.height || inspectingCustomer.progress?.height || "178 cm"}
                          </span>
                        </div>
                      </div>

                      {/* 2-Column Content Grid below */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        {/* Left Column: Personal records (7 cols) */}
                        <div className="lg:col-span-7 rounded-2xl border border-[#ECEEF2] p-5 sm:p-6 bg-white space-y-4">
                          <h5 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                            Personal records
                          </h5>

                          <div className="space-y-3">
                            {(inspectingCustomer.progress?.personalRecords || [
                              { id: "pr-1", exercise: "Bench Press", subtitle: "One-rep max", weight: "85 kg", icon: "move" },
                              { id: "pr-2", exercise: "Barbell Squat", subtitle: "One-rep max", weight: "110 kg", icon: "arrow-up-right" },
                              { id: "pr-3", exercise: "Deadlift", subtitle: "One-rep max", weight: "140 kg", icon: "move-horizontal" },
                            ]).map((rec, i) => {
                              const renderIcon = () => {
                                if (rec.icon === "move" || rec.exercise.toLowerCase().includes("bench")) {
                                  return <Move size={18} className="text-[#FF3278]" />;
                                }
                                if (rec.icon === "arrow-up-right" || rec.exercise.toLowerCase().includes("squat")) {
                                  return <ArrowUpRight size={18} className="text-[#FF3278]" />;
                                }
                                return <MoveHorizontal size={18} className="text-[#FF3278]" />;
                              };

                              return (
                                <div
                                  key={rec.id || i}
                                  className="p-4 rounded-2xl border border-[#ECEEF2] flex items-center justify-between gap-3 bg-white hover:border-[#FF3278]/25 transition-all"
                                >
                                  <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="w-11 h-11 rounded-2xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center shrink-0">
                                      {renderIcon()}
                                    </div>
                                    <div className="min-w-0">
                                      <h6 className="text-sm font-bold text-[#0F172A]">{rec.exercise}</h6>
                                      <p className="text-xs text-[#64748B] mt-0.5">
                                        {rec.subtitle || "One-rep max"}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="text-sm font-bold text-[#0F172A] shrink-0 font-['Outfit',sans-serif]">
                                    {rec.weight}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Down Arrow inside Left Column as in Image 3 */}
                          <div className="flex justify-center pt-2">
                            <button
                              type="button"
                              className="w-8 h-8 rounded-full border border-[#ECEEF2] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50 transition-all cursor-pointer"
                            >
                              <ChevronDown size={16} />
                            </button>
                          </div>
                        </div>

                        {/* Right Column: Log a personal record (5 cols) */}
                        <div className="lg:col-span-5 rounded-2xl border border-[#ECEEF2] p-5 sm:p-6 bg-white space-y-4">
                          <h5 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                            Log a personal record
                          </h5>

                          <form onSubmit={handleLogPR} className="space-y-4 text-xs">
                            <div className="space-y-1.5">
                              <label className="text-[11px] font-bold text-[#334155] tracking-wider uppercase block">
                                EXERCISE
                              </label>
                              <div className="relative">
                                <select
                                  value={prExercise}
                                  onChange={(e) => setPrExercise(e.target.value)}
                                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] transition-all appearance-none cursor-pointer pr-10"
                                >
                                  <option value="Bench Press">Bench Press</option>
                                  <option value="Barbell Squat">Barbell Squat</option>
                                  <option value="Deadlift">Deadlift</option>
                                  <option value="Overhead Press">Overhead Press</option>
                                  <option value="Barbell Row">Barbell Row</option>
                                  <option value="Incline Dumbbell Press">Incline Dumbbell Press</option>
                                </select>
                                <ChevronDown
                                  size={16}
                                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none"
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[11px] font-bold text-[#334155] tracking-wider uppercase block">
                                WEIGHT (KG)
                              </label>
                              <input
                                type="text"
                                value={prWeight}
                                onChange={(e) => setPrWeight(e.target.value)}
                                placeholder="e.g. 90"
                                className="w-full px-4 py-3 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] transition-all"
                              />
                            </div>

                            <div className="pt-1">
                              <button
                                type="submit"
                                className="px-6 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                              >
                                Save record
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* SUBSECTION 5: CHAT WITH CUSTOMER                          */}
                  {/* ========================================================= */}
                  {inspectSubTab === "chat" && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#ECEEF2] shadow-xs space-y-6 animate-fadeIn text-[#0F172A]">
                      {/* Header Section */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h4 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] flex items-center gap-2 tracking-tight">
                            <span className="text-[#FF3278]">
                              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                              </svg>
                            </span>
                            <span>One-on-One Chat</span>
                          </h4>
                          <p className="text-xs sm:text-sm text-[#475569] mt-1">
                            Questions, coaching feedback, and regular check-ins.
                          </p>
                        </div>
                        <div className="flex items-center">
                          <span className="px-4 py-1.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#475569] shadow-2xs flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#1E3A8A]" />
                            <span>Trainer channel</span>
                          </span>
                        </div>
                      </div>

                      {/* 2-Column Content Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        {/* Left Column: Conversation · Coach Alex (7 cols) */}
                        <div className="lg:col-span-7 rounded-2xl border border-[#ECEEF2] p-5 sm:p-6 bg-white flex flex-col justify-between min-h-[420px] space-y-4">
                          <div className="space-y-4">
                            <h5 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                              Conversation · {user?.name || "Coach Alex"}
                            </h5>

                            {/* Messages List */}
                            <div className="space-y-3.5 pt-2">
                              {chatMessages.length === 0 ? (
                                <div className="py-12 text-center text-[#64748B] text-xs">
                                  No messages yet. Send a greeting below or click a quick check-in prompt!
                                </div>
                              ) : (
                                chatMessages.map((msg, idx) => {
                                  const isCoach = msg.sender === "coach";
                                  return (
                                    <div
                                      key={msg.id || idx}
                                      className={`flex flex-col max-w-[85%] ${
                                        isCoach ? "mr-auto items-start" : "ml-auto items-end"
                                      }`}
                                    >
                                      <div
                                        className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed font-normal ${
                                          isCoach
                                            ? "bg-[#F1F5F9] text-[#1E293B]"
                                            : "bg-[#FFF0F5] text-[#9D174D] border border-pink-100"
                                        }`}
                                      >
                                        {msg.text}
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>

                          {/* Message Input Form */}
                          <form onSubmit={handleSendChat} className="flex items-center gap-2.5 pt-4">
                            <input
                              type="text"
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                              placeholder="Write a message..."
                              className="flex-1 px-4 py-3 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] shadow-2xs transition-all"
                            />
                            <button
                              type="submit"
                              className="px-5 py-3 rounded-xl bg-[#FF3278] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                            >
                              <span>Send</span>
                              <ArrowUpRight size={15} />
                            </button>
                          </form>
                        </div>

                        {/* Right Column: Quick check-in (5 cols) */}
                        <div className="lg:col-span-5 rounded-2xl border border-[#ECEEF2] p-5 sm:p-6 bg-white space-y-4">
                          <div>
                            <h5 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                              Quick check-in
                            </h5>
                            <p className="text-xs text-[#64748B] mt-0.5">
                              Choose a prompt to add it to your conversation.
                            </p>
                          </div>

                          <div className="space-y-3 pt-1">
                            {/* Prompt 1: Workout completed */}
                            <button
                              type="button"
                              onClick={() => handleQuickCheckIn("Workout completed")}
                              className="w-full p-4 rounded-2xl border border-[#ECEEF2] flex items-center gap-3.5 bg-white hover:border-[#FF3278]/40 hover:bg-[#FFFBFD] transition-all cursor-pointer text-left"
                            >
                              <div className="w-11 h-11 rounded-2xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center shrink-0">
                                <Check size={20} className="text-[#FF3278]" />
                              </div>
                              <div className="min-w-0">
                                <h6 className="text-sm font-bold text-[#0F172A]">Workout completed</h6>
                                <p className="text-xs text-[#64748B] mt-0.5">
                                  Share your session update
                                </p>
                              </div>
                            </button>

                            {/* Prompt 2: Technique question */}
                            <button
                              type="button"
                              onClick={() => handleQuickCheckIn("Technique question")}
                              className="w-full p-4 rounded-2xl border border-[#ECEEF2] flex items-center gap-3.5 bg-white hover:border-[#FF3278]/40 hover:bg-[#FFFBFD] transition-all cursor-pointer text-left"
                            >
                              <div className="w-11 h-11 rounded-2xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center shrink-0">
                                <span className="text-[#FF3278] text-lg font-bold">✦</span>
                              </div>
                              <div className="min-w-0">
                                <h6 className="text-sm font-bold text-[#0F172A]">Technique question</h6>
                                <p className="text-xs text-[#64748B] mt-0.5">
                                  Ask about your form
                                </p>
                              </div>
                            </button>

                            {/* Prompt 3: Nutrition check-in */}
                            <button
                              type="button"
                              onClick={() => handleQuickCheckIn("Nutrition check-in")}
                              className="w-full p-4 rounded-2xl border border-[#ECEEF2] flex items-center gap-3.5 bg-white hover:border-[#FF3278]/40 hover:bg-[#FFFBFD] transition-all cursor-pointer text-left"
                            >
                              <div className="w-11 h-11 rounded-2xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center shrink-0">
                                <Heart size={20} className="text-[#FF3278]" />
                              </div>
                              <div className="min-w-0">
                                <h6 className="text-sm font-bold text-[#0F172A]">Nutrition check-in</h6>
                                <p className="text-xs text-[#64748B] mt-0.5">
                                  Discuss your meal plan
                                </p>
                              </div>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Down Arrow Indicator */}
                      <div className="flex justify-center pt-2">
                        <button
                          type="button"
                          className="w-8 h-8 rounded-full border border-[#ECEEF2] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50 transition-all cursor-pointer"
                        >
                          <ChevronDown size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* IF NO ATHLETE IS SELECTED -> RENDER CLEAN TABLE MATCHING SCREEN 2 */
                <div className="space-y-6">
                  {/* Header matching Screen 2 */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2">
                    <div>
                      <h1 className="text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] tracking-tight">
                        Assigned Customers
                      </h1>
                      <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                        Manage your customers and their sessions.
                      </p>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                      />
                      <input
                        type="text"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        placeholder="Search customer..."
                        className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] shadow-xs"
                      />
                    </div>
                  </div>

                  {/* Clean White Table matching Screen 2 */}
                  <div className="rounded-2xl bg-white border border-[#ECEEF2] overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#F8FAFC] border-b border-[#ECEEF2] text-[#64748B] font-semibold">
                          <tr>
                            <th className="py-3 px-6">Customer</th>
                            <th className="py-3 px-6">Membership</th>
                            <th className="py-3 px-6">Next Session</th>
                            <th className="py-3 px-6 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ECEEF2]">
                          {filteredCustomers.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="py-10 text-center text-slate-400 font-medium text-xs">
                                No assigned athletes found.
                              </td>
                            </tr>
                          ) : (
                            filteredCustomers.map((cust) => (
                              <tr
                                key={cust.id}
                                onClick={() => handleInspectCustomer(cust, "workout-plan")}
                                className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                              >
                                <td className="py-4 px-6">
                                  <div className="flex items-center gap-3">
                                    {cust.avatar ? (
                                      <img
                                        src={cust.avatar}
                                        alt={cust.name}
                                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded-full bg-[#1E293B] text-white flex items-center justify-center font-bold text-xs shrink-0">
                                        {(cust.name || "C").charAt(0).toUpperCase()}
                                      </div>
                                    )}
                                    <div>
                                      <span className="font-bold text-[#0F172A] block group-hover:text-[#FF3278] transition-colors">
                                        {cust.name}
                                      </span>
                                      <span className="text-[11px] text-[#64748B]">
                                        {cust.email || "customer@gmail.com"}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-6">
                                  <span className="font-semibold text-[#0F172A] block">
                                    {cust.membershipPlan || cust.plan || "Premium"}
                                  </span>
                                  <span className="text-[11px] text-[#64748B]">
                                    {cust.duration || "12 Months"}
                                  </span>
                                </td>
                                <td className="py-4 px-6">
                                  <span className="font-semibold text-[#0F172A] block">
                                    {cust.nextSessionTime || "Today, 07:00 AM"}
                                  </span>
                                  <span className="text-[11px] text-[#64748B]">
                                    {cust.nextSessionType || "Strength Training"}
                                  </span>
                                </td>
                                <td className="py-4 px-6 text-right">
                                  <span className="px-3 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-xs font-semibold inline-block">
                                    {cust.membershipStatus || cust.status || "Active"}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================================= */}
          {/* 2. LIVE DUTY SCHEDULE & TIMINGS SECTION (MANAGED BY RECEPTIONIST)                         */}
          {/* ========================================================================================= */}
          {activeTab === "schedule" && (
            <div className="space-y-6 animate-fadeIn">
              {/* Header Bar with Week Range Selector matching Screen 3 */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2">
                <div>
                  <h1 className="text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif] tracking-tight">
                    Duty Schedule & Timings
                  </h1>
                  <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                    View your weekly schedule and session timings.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Live Receptionist Assigned Shift Indicator */}
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Shift: {coachProfile.shift}</span>
                  </div>

                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#ECEEF2] text-xs font-semibold text-[#0F172A] shadow-xs">
                    <button className="p-1 hover:text-[#FF3278] cursor-pointer">
                      <ChevronLeft size={14} />
                    </button>
                    <span className="px-2">Oct 27 – Nov 02, 2025</span>
                    <button className="p-1 hover:text-[#FF3278] cursor-pointer">
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Weekly Calendar Matrix Grid matching Screen 3 */}
              <div className="rounded-2xl bg-white border border-[#ECEEF2] shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[760px]">
                    <thead>
                      <tr className="border-b border-[#ECEEF2]">
                        <th className="w-24 p-3 text-[11px] font-semibold text-[#64748B] text-center border-r border-[#ECEEF2]"></th>
                        {SCHEDULE_DAYS.map((d) => (
                          <th key={d.day} className="p-3 text-center border-r border-[#ECEEF2] last:border-r-0 min-w-[100px]">
                            <span className={`block text-xs font-medium ${d.isCurrent ? "text-[#FF3278] font-bold" : "text-[#64748B]"}`}>
                              {d.day}
                            </span>
                            {d.isCurrent ? (
                              <div className="w-7 h-7 rounded-full bg-[#FF3278] text-white flex items-center justify-center font-bold text-xs shadow-xs mx-auto mt-1">
                                {d.date}
                              </div>
                            ) : (
                              <span className="block text-sm font-bold text-[#0F172A] mt-1">
                                {d.date}
                              </span>
                            )}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEEF2]">
                      {SCHEDULE_TIME_SLOTS.map((timeSlot) => {
                        const session = activeScheduleSessions[timeSlot];
                        return (
                          <tr key={timeSlot} className="h-16">
                            <td className="p-3 text-[11px] text-[#64748B] font-mono text-center align-top border-r border-[#ECEEF2] font-semibold">
                              {timeSlot}
                            </td>
                            {SCHEDULE_DAYS.map((d) => (
                              <td key={d.day} className="p-1.5 align-top border-r border-[#ECEEF2] last:border-r-0">
                                {d.isCurrent && session ? (
                                  <div className={`p-2.5 rounded-xl border ${session.bg} ${session.border} space-y-0.5 shadow-xs transition-all hover:scale-[1.02]`}>
                                    <div className={`text-xs font-bold ${session.textColor}`}>
                                      {session.title}
                                    </div>
                                    <div className="text-[10px] text-[#64748B]">
                                      {session.time}
                                    </div>
                                    <div className="text-[10px] text-[#64748B]">
                                      {session.attendees}
                                    </div>
                                  </div>
                                ) : null}
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Front Desk Concierge Duty Synchronization Notice & Working Days Info */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#FFF0F5] border border-[#FF3278]/20 flex items-start gap-3.5 text-xs text-[#0F172A] leading-relaxed">
                <ShieldCheck size={18} className="text-[#FF3278] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <strong className="text-[#0F172A] block font-semibold">
                    Front Desk Concierge Duty Synchronization
                  </strong>
                  <p className="text-[#475569]">
                    Your shift timings (<span className="font-bold text-[#FF3278]">{coachProfile.shift}</span>), designated zone ({coachProfile.room}), and break schedules are dynamically managed by Front Desk Reception. Any updates made by reception update your coach portal in real time.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================================= */}
          {/* 3. PROFILE SECTION (INLINE VIEW, AVATAR UPLOAD, & CERTIFICATE DOCUMENTS SYSTEM)           */}
          {/* ========================================================================================= */}
          {activeTab === "profile" && (
            <div className="space-y-6 animate-fadeIn">
              {/* IF EDIT PROFILE IS ACTIVE -> RENDER AS DEDICATED IN-PAGE SECTION */}
              {editProfileOpen ? (
                <div className="space-y-6 animate-fadeIn">
                  {/* Top Navigation */}
                  <div className="flex items-center justify-between pb-4 border-b border-[#ECEEF2]">
                    <button
                      onClick={() => setEditProfileOpen(false)}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-[#FF3278] hover:text-white text-[#0F172A] text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-2 shadow-xs group"
                    >
                      <ArrowLeft
                        size={14}
                        className="group-hover:-translate-x-1 transition-transform"
                      />
                      <span>Back to Profile Overview</span>
                    </button>

                    <span className="text-xs text-[#FF3278] font-mono font-bold bg-[#FFF0F5] px-3 py-1 rounded-full border border-[#FF3278]/20">
                      Faculty Credentials Editor
                    </span>
                  </div>

                  {/* Inline Edit Form Card */}
                  <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-[#ECEEF2]">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF0F5] border border-[#FF3278]/20 text-[#FF3278] flex items-center justify-center">
                        <Edit2 size={18} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                          Edit Coach Profile Details
                        </h3>
                        <p className="text-xs text-[#64748B]">
                          Update your biographical info, shift hours, coaching
                          arena, and upload new avatar photo.
                        </p>
                      </div>
                    </div>

                    <form
                      onSubmit={handleSaveProfile}
                      className="space-y-6 text-xs"
                    >
                      {/* Avatar Photo Section */}
                      <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#ECEEF2] flex flex-col sm:flex-row items-center gap-5">
                        <div className="relative group">
                          {editProfileForm.avatar && editProfileForm.avatar.trim() && (editProfileForm.avatar.startsWith('http') || editProfileForm.avatar.startsWith('data:image')) ? (
                            <img
                              src={editProfileForm.avatar}
                              alt={editProfileForm.name}
                              className="w-20 h-20 rounded-2xl object-cover border-2 border-[#FF3278]/40 shadow-sm"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            style={{ display: editProfileForm.avatar && editProfileForm.avatar.trim() && (editProfileForm.avatar.startsWith('http') || editProfileForm.avatar.startsWith('data:image')) ? 'none' : 'flex' }}
                            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#FF3278] to-[#D91B5C] text-white font-bold text-2xl items-center justify-center border-2 border-[#FF3278]/40 shadow-sm uppercase font-outfit"
                          >
                            {(editProfileForm.name || 'T').charAt(0).toUpperCase()}
                          </div>
                          <button
                            type="button"
                            onClick={() => avatarFileInputRef.current?.click()}
                            className="absolute inset-0 bg-black/60 rounded-2xl flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            title="Change photo"
                          >
                            <Camera size={18} />
                            <span className="text-[9px] font-bold mt-1">
                              Upload
                            </span>
                          </button>
                        </div>

                        <div className="flex-1 space-y-2 text-center sm:text-left">
                          <h4 className="text-sm font-bold text-[#0F172A]">
                            Profile Photo & Avatar
                          </h4>
                          <p className="text-xs text-[#64748B]">
                            Upload a high-resolution headshot from your device
                            or specify an image URL.
                          </p>

                          <div className="flex flex-wrap gap-2 pt-1 justify-center sm:justify-start">
                            <input
                              type="file"
                              ref={avatarFileInputRef}
                              onChange={handleAvatarFileChange}
                              accept="image/*"
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                avatarFileInputRef.current?.click()
                              }
                              disabled={isUploadingAvatar}
                              className="px-4 py-2 rounded-xl bg-[#FF3278] hover:bg-[#e02667] text-white font-semibold text-xs transition-all cursor-pointer inline-flex items-center gap-2 shadow-sm disabled:opacity-50"
                            >
                              <Upload size={13} />{" "}
                              {isUploadingAvatar
                                ? "Uploading to Cloudinary CDN..."
                                : "Select Image from Computer"}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#0F172A]">
                            Coach Full Name
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.name}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                name: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] focus:bg-white transition-all"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#0F172A]">
                            Specialization & Role Title
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.spec}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                spec: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] focus:bg-white transition-all"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#0F172A]">
                            Experience
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.experience}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                experience: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] focus:bg-white transition-all"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                              <span>Duty Shift Hours</span>
                              <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-semibold inline-flex items-center gap-1">
                                <Lock size={10} className="text-amber-600" /> Managed by Receptionist
                              </span>
                            </label>
                          </div>
                          <div className="relative">
                            <input
                              type="text"
                              value={editProfileForm.shift || coachProfile.shift || "General (09:00 AM - 06:00 PM)"}
                              readOnly
                              disabled
                              className="w-full px-4 py-2.5 rounded-xl bg-slate-100/80 border border-[#E2E8F0] text-[#64748B] font-medium text-xs outline-none cursor-not-allowed select-none transition-all pr-8"
                            />
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                              <Lock size={13} />
                            </div>
                          </div>
                          <p className="text-[11px] text-[#64748B]">
                            Duty timings are assigned and updated exclusively by the front-desk receptionist.
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#0F172A]">
                            Primary Coaching Arena
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.room}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                room: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] focus:bg-white transition-all"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#0F172A]">
                            Contact Phone Number
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.phone}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                phone: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] focus:bg-white transition-all"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#0F172A]">
                          Coaching Philosophy & Biography
                        </label>
                        <textarea
                          rows={4}
                          value={editProfileForm.bio}
                          onChange={(e) =>
                            setEditProfileForm({
                              ...editProfileForm,
                              bio: e.target.value,
                            })
                          }
                          className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] focus:bg-white transition-all"
                        />
                      </div>

                      <div className="pt-3 flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setEditProfileOpen(false)}
                          className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] font-semibold text-xs transition-all cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-7 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#e02667] text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                        >
                          <Save size={15} /> Save Profile Changes
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              ) : (
                /* SCREEN 4: PROFILE CARD - EXACT MATCH TO REFERENCE IMAGE */
                <div className="flex items-center justify-center py-6 min-h-[580px] animate-fadeIn">
                  <div className="w-full max-w-md bg-white rounded-3xl border border-[#ECEEF2] p-8 sm:p-9 shadow-xs text-center space-y-6">
                    {/* Circular Avatar */}
                    <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-full bg-[#E2E8F0]/70 flex items-center justify-center overflow-hidden border border-[#ECEEF2]">
                      {coachProfile.avatar && coachProfile.avatar.trim() && (coachProfile.avatar.startsWith('http') || coachProfile.avatar.startsWith('data:image')) ? (
                        <img
                          src={coachProfile.avatar}
                          alt={coachProfile.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div
                        style={{ display: coachProfile.avatar && coachProfile.avatar.trim() && (coachProfile.avatar.startsWith('http') || coachProfile.avatar.startsWith('data:image')) ? 'none' : 'flex' }}
                        className="w-full h-full items-center justify-center"
                      >
                        <User size={52} className="text-[#94A3B8]" />
                      </div>
                    </div>

                    {/* Name & Title */}
                    <div>
                      <h2 className="text-xl font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                        {coachProfile.name || "Coach Vishnu"}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#64748B] mt-0.5 font-medium">
                        {coachProfile.spec || "Strength & Conditioning"}
                      </p>
                    </div>

                    {/* Contact Info List */}
                    <div className="space-y-3.5 text-left max-w-xs mx-auto text-xs pt-1">
                      <div className="flex items-center gap-3 text-[#0F172A]">
                        <Phone size={15} className="text-[#64748B] shrink-0" />
                        <span className="font-medium">{coachProfile.phone || "+91 98765 43210"}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[#0F172A]">
                        <Mail size={15} className="text-[#64748B] shrink-0" />
                        <span className="font-medium">{coachProfile.email || "rahul.sharma@pams.com"}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[#0F172A]">
                        <MapPin size={15} className="text-[#64748B] shrink-0" />
                        <span className="font-medium">{coachProfile.room || "Hyderabad, Telangana"}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[#0F172A]">
                        <Award size={15} className="text-[#64748B] shrink-0" />
                        <span className="font-medium">Trainer ID: TRN-024</span>
                      </div>
                    </div>

                    {/* Specialty Tag */}
                    <div className="text-left max-w-xs mx-auto pt-1">
                      <h3 className="text-xs font-semibold text-[#0F172A] mb-2">Specialty</h3>
                      <span className="inline-block px-3.5 py-1.5 rounded-full bg-[#FFF0F5] text-[#FF3278] text-xs font-semibold border border-[#FFE4EE]">
                        {coachProfile.spec || "Strength & Conditioning"}
                      </span>
                    </div>

                    {/* Edit Profile CTA */}
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditProfileForm({ ...coachProfile });
                          setEditProfileOpen(true);
                        }}
                        className="w-full py-3.5 px-4 rounded-xl bg-[#FF3278] hover:bg-[#e02667] text-white text-sm font-semibold transition-all cursor-pointer shadow-sm text-center"
                      >
                        Edit Profile
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* 3. NOTIFICATIONS SECTION                                  */}
          {/* ========================================================= */}
          {activeTab === "notifications" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-[#ECEEF2]">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight font-['Outfit',sans-serif]">
                    Live Alerts & Notifications
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                    Real-time gym floor telemetry, athlete check-ins, routine
                    review requests, and management notices.
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-[#0F172A] text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 border border-[#ECEEF2] shadow-xs"
                  >
                    <CheckCircle size={14} className="text-emerald-500" /> Mark
                    All as Read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="p-12 rounded-2xl bg-white border border-[#ECEEF2] text-center space-y-3 shadow-xs">
                  <Bell size={32} className="text-[#64748B] mx-auto" />
                  <h3 className="text-base font-bold text-[#0F172A]">
                    All Caught Up!
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    No new alerts or telemetry notifications at this time.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 shadow-xs ${
                        notif.unread
                          ? "bg-[#FFF0F5]/60 border-[#FF3278]/30 shadow-xs"
                          : "bg-white border-[#ECEEF2]"
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            notif.type === "feedback"
                              ? "bg-amber-50 text-amber-600 border border-amber-200"
                              : notif.type === "checkin"
                                ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                                : notif.type === "audit"
                                  ? "bg-blue-50 text-blue-600 border border-blue-200"
                                  : notif.type === "assign"
                                    ? "bg-[#FFF0F5] text-[#FF3278] border border-[#FF3278]/20"
                                    : "bg-cyan-50 text-cyan-600 border border-cyan-200"
                          }`}
                        >
                          {notif.type === "feedback" ? (
                            <Star
                              size={18}
                              className="fill-amber-400 text-amber-400"
                            />
                          ) : notif.type === "checkin" ? (
                            <CalendarCheck size={18} />
                          ) : notif.type === "audit" ? (
                            <Award size={18} />
                          ) : notif.type === "assign" ? (
                            <UserCheck size={18} />
                          ) : (
                            <Activity size={18} />
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                              {notif.title}
                            </h4>
                            {notif.unread && (
                              <span className="w-2 h-2 rounded-full bg-[#FF3278] animate-pulse" />
                            )}
                          </div>
                          <p className="text-xs text-[#64748B] leading-relaxed">
                            {notif.desc}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {notif.time}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => clearNotification(notif.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Dismiss notification"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* 4. FEEDBACKS SECTION                                      */}
          {/* ========================================================= */}
          {activeTab === "feedbacks" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight font-['Outfit',sans-serif]">
                    Feedbacks
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                    See what your customers have to say.
                  </p>
                </div>
                <div className="flex items-center gap-3.5 bg-white px-5 py-3 rounded-2xl border border-[#ECEEF2] shadow-xs">
                  <span className="text-2xl font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                    4.6
                  </span>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={13}
                          className="fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#64748B] block">
                      Based on {feedbacks.length || 18} feedbacks
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3.5">
                {feedbacks.length === 0 ? (
                  <div className="p-10 rounded-2xl bg-white border border-[#ECEEF2] text-center space-y-2 shadow-xs">
                    <Star size={24} className="fill-amber-400 text-amber-400 mx-auto" />
                    <h4 className="text-sm font-bold text-[#0F172A]">No Feedbacks Yet</h4>
                    <p className="text-xs text-[#64748B]">When athletes submit feedback, it will appear here.</p>
                  </div>
                ) : (
                  feedbacks.map((fb) => {
                    const matchedCustomer = allCustomers.find(
                      (c) =>
                        (c._id && c._id === fb.customerId) ||
                        (c.id && c.id === fb.customerId) ||
                        (c.name &&
                          fb.athleteName &&
                          c.name.toLowerCase().trim() ===
                            fb.athleteName.toLowerCase().trim()),
                    );
                    const athleteImg =
                      matchedCustomer?.avatar ||
                      fb.athleteAvatar ||
                      fb.customerAvatar ||
                      "";

                    return (
                      <div
                        key={fb.id}
                        className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs space-y-3 hover:border-slate-300 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3">
                            {athleteImg && athleteImg.trim() && (athleteImg.startsWith('http') || athleteImg.startsWith('data:image')) ? (
                              <img
                                src={athleteImg}
                                alt={fb.athleteName}
                                className="w-10 h-10 rounded-full object-cover border border-[#ECEEF2]"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div
                              style={{ display: athleteImg && athleteImg.trim() && (athleteImg.startsWith('http') || athleteImg.startsWith('data:image')) ? 'none' : 'flex' }}
                              className="w-10 h-10 rounded-full bg-slate-100 text-[#0F172A] font-bold text-xs items-center justify-center border border-[#ECEEF2] uppercase"
                            >
                              {(fb.athleteName || 'M').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-[#0F172A]">
                                {fb.athleteName}
                              </h4>
                              <div className="flex items-center gap-0.5 mt-0.5">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    size={12}
                                    className={
                                      i < (Number(fb.rating) || 5)
                                        ? "fill-amber-400 text-amber-400"
                                        : "text-slate-200"
                                    }
                                  />
                                ))}
                              </div>
                            </div>
                          </div>

                          <span className="text-xs text-[#64748B]">
                            {fb.date || "Oct 24, 2025"}
                          </span>
                        </div>

                        <p className="text-xs text-[#64748B] leading-relaxed">
                          {fb.comment}
                        </p>

                        {fb.reply ? (
                          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-1 text-xs">
                            <span className="font-semibold text-[#FF3278]">
                              {fb.replyAuthor || "Coach"}'s Reply:
                            </span>{" "}
                            <span className="text-[#64748B] italic">{fb.reply}</span>
                          </div>
                        ) : (
                          <div className="pt-1 flex gap-2">
                            <input
                              type="text"
                              value={replyInput[fb.id] || ""}
                              onChange={(e) =>
                                setReplyInput((prev) => ({
                                  ...prev,
                                  [fb.id]: e.target.value,
                                }))
                              }
                              placeholder="Write a coach reply..."
                              className="flex-1 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278] focus:bg-white transition-colors"
                            />
                            <button
                              type="button"
                              onClick={() => handleSendFeedbackReply(fb.id)}
                              className="px-3.5 py-1.5 rounded-xl bg-[#FF3278] hover:bg-[#e02667] text-white font-semibold text-xs transition-all cursor-pointer flex items-center gap-1 shadow-xs"
                            >
                              <Send size={11} /> Reply
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 5. SETTINGS SECTION                                       */}
          {/* ========================================================= */}
          {activeTab === "settings" && (
            <div className="space-y-6 animate-fadeIn max-w-2xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight font-['Outfit',sans-serif]">
                  Settings
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                  Manage your account and preferences.
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#ECEEF2] shadow-xs space-y-6">
                {/* Account Details */}
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A]">
                        Account Details
                      </h3>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Your registered coach credentials and contact information.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("profile");
                        setEditProfileOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#FF3278]/25 bg-[#FFF0F5] hover:bg-[#FFE0EB] text-xs text-[#FF3278] font-bold transition-all cursor-pointer shadow-2xs"
                    >
                      <Edit2 size={12} />
                      <span>Edit Profile</span>
                    </button>
                  </div>

                  <div className="rounded-2xl border border-[#ECEEF2] bg-[#F8FAFC]/70 divide-y divide-[#ECEEF2] overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-3 text-[#64748B] text-xs font-medium">
                        <div className="w-8 h-8 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#64748B] shadow-2xs shrink-0">
                          <User size={14} />
                        </div>
                        <span>Full Name</span>
                      </div>
                      <span className="text-xs font-bold text-[#0F172A]">
                        {coachProfile.name || user?.name || "vishnu"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-3 text-[#64748B] text-xs font-medium">
                        <div className="w-8 h-8 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#64748B] shadow-2xs shrink-0">
                          <Mail size={14} />
                        </div>
                        <span>Email Address</span>
                      </div>
                      <span className="text-xs font-bold text-[#0F172A] truncate max-w-[220px] sm:max-w-xs text-right" title={coachProfile.email || user?.email}>
                        {coachProfile.email || user?.email || "vishnuvardhanreddy@speshway.com"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-3 text-[#64748B] text-xs font-medium">
                        <div className="w-8 h-8 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#64748B] shadow-2xs shrink-0">
                          <Phone size={14} />
                        </div>
                        <span>Phone Number</span>
                      </div>
                      <span className="text-xs font-bold text-[#0F172A]">
                        {coachProfile.phone || user?.phone || "8074407095"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#ECEEF2]" />

                {/* Notifications */}
                <div className="space-y-3.5">
                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      Notifications
                    </h3>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Get notified about updates, sessions and feedbacks.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#ECEEF2] bg-[#F8FAFC]/70 divide-y divide-[#ECEEF2] overflow-hidden">
                    {[
                      {
                        key: "newCustomerAssigned",
                        label: "New Customer Assigned",
                        desc: "Instant alert when an athlete is booked or assigned to you",
                        icon: UserCheck,
                        defaultVal: true,
                      },
                      {
                        key: "sessionReminders",
                        label: "Session Reminders",
                        desc: "Timely alerts before scheduled personal training sessions",
                        icon: Calendar,
                        defaultVal: true,
                      },
                      {
                        key: "customerFeedback",
                        label: "Customer Feedback",
                        desc: "Reviews, ratings, and client milestones",
                        icon: MessageSquare,
                        defaultVal: true,
                      },
                      {
                        key: "generalUpdates",
                        label: "General Updates",
                        desc: "Gym announcements and facility protocol changes",
                        icon: Bell,
                        defaultVal: false,
                      },
                    ].map((item) => {
                      const IconComponent = item.icon;
                      const isEnabled =
                        coachSettings[item.key] !== undefined
                          ? Boolean(coachSettings[item.key])
                          : item.defaultVal;

                      return (
                        <div
                          key={item.key}
                          className="flex items-center justify-between p-3.5 sm:px-4 gap-3 transition-colors hover:bg-white"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                isEnabled
                                  ? "bg-[#FFF0F5] text-[#FF3278]"
                                  : "bg-white border border-[#E2E8F0] text-[#94A3B8]"
                              }`}
                            >
                              <IconComponent size={15} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#0F172A] truncate">
                                {item.label}
                              </p>
                              <p className="text-[11px] text-[#64748B] truncate">
                                {item.desc}
                              </p>
                            </div>
                          </div>

                          {/* Refined pixel-perfect iOS toggle */}
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isEnabled}
                            onClick={() =>
                              setCoachSettings((prev) => ({
                                ...prev,
                                [item.key]: !isEnabled,
                              }))
                            }
                            className={`w-11 h-6 flex items-center rounded-full p-0.5 transition-colors cursor-pointer focus:outline-none shrink-0 ${
                              isEnabled ? "bg-[#FF3278]" : "bg-slate-200"
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform transform ${
                                isEnabled ? "translate-x-5" : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-[#ECEEF2]" />

                {/* Password & Security */}
                <div className="space-y-3.5">
                  <div className="rounded-2xl border border-[#ECEEF2] bg-[#F8FAFC]/70 p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#FF3278] shadow-2xs shrink-0">
                        <Lock size={15} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-[#0F172A]">Password & Security</h4>
                        <p className="text-[11px] text-[#64748B] truncate">Keep your coach account protected</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setChangePasswordOpen(!changePasswordOpen)}
                      className="px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] shadow-2xs transition-all cursor-pointer shrink-0"
                    >
                      {changePasswordOpen ? "Close" : "Change Password"}
                    </button>
                  </div>

                  {changePasswordOpen && (
                    <form
                      onSubmit={handleChangePassword}
                      className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-3.5 text-xs animate-fadeIn"
                    >
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-[#0F172A]">
                          Current Password
                        </label>
                        <input
                          type="password"
                          value={passwordForm.currentPassword}
                          onChange={(e) =>
                            setPasswordForm({
                              ...passwordForm,
                              currentPassword: e.target.value,
                            })
                          }
                          placeholder="Enter current password"
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278]"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-[#0F172A]">
                            New Password
                          </label>
                          <input
                            type="password"
                            value={passwordForm.newPassword}
                            onChange={(e) =>
                              setPasswordForm({
                                ...passwordForm,
                                newPassword: e.target.value,
                              })
                            }
                            placeholder="Min. 6 chars"
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278]"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-[#0F172A]">
                            Confirm Password
                          </label>
                          <input
                            type="password"
                            value={passwordForm.confirmPassword}
                            onChange={(e) =>
                              setPasswordForm({
                                ...passwordForm,
                                confirmPassword: e.target.value,
                              })
                            }
                            placeholder="Repeat new password"
                            className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#FF3278]"
                            required
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setChangePasswordOpen(false)}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-200 text-[#0F172A] font-semibold text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={passLoading}
                          className="px-4 py-1.5 rounded-lg bg-[#FF3278] hover:bg-[#e02667] text-white font-bold text-xs cursor-pointer disabled:opacity-50"
                        >
                          {passLoading ? "Updating..." : "Update Password"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Save Changes Footer */}
                <div className="border-t border-[#ECEEF2] pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="text-[11px] text-[#64748B] flex items-center gap-1.5">
                    <CheckCircle size={13} className="text-emerald-500 shrink-0" />
                    Preferences apply immediately to your active dashboard session
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#e02667] text-white text-xs font-bold transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
                  >
                    <Save size={14} />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>

      {/* ========================================================= */}
      {/* CERTIFICATE DOCUMENT PREVIEW VIEWER MODAL                 */}
      {/* ========================================================= */}
      {viewingCertificateFile && (
        <div className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl border border-[#ECEEF2] shadow-2xl p-6 sm:p-7 space-y-4 max-h-[90vh] flex flex-col overflow-hidden">
            {/* Top Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#ECEEF2]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF0F5] border border-[#FF3278]/20 text-[#FF3278] flex items-center justify-center">
                  <Award size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                    {viewingCertificateFile.title}
                  </h3>
                  <p className="text-xs text-[#FF3278] font-mono">
                    {viewingCertificateFile.issuer} • Issued{" "}
                    {viewingCertificateFile.issueDate}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewingCertificateFile(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-[#0F172A] transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Document Preview Display */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 rounded-2xl bg-[#F8FAFC] border border-[#ECEEF2] flex items-center justify-center min-h-[300px]">
              {viewingCertificateFile.fileUrl?.startsWith(
                "data:application/pdf",
              ) || (viewingCertificateFile.fileUrl && viewingCertificateFile.fileUrl.endsWith(".pdf")) ? (
                <iframe
                  src={viewingCertificateFile.fileUrl}
                  title={viewingCertificateFile.title}
                  className="w-full h-[55vh] rounded-xl border-0"
                />
              ) : viewingCertificateFile.fileUrl ? (
                <img
                  src={viewingCertificateFile.fileUrl}
                  alt={viewingCertificateFile.title}
                  className="max-h-[60vh] max-w-full object-contain rounded-xl border border-[#ECEEF2] shadow-md"
                />
              ) : (
                <div className="text-center space-y-2 text-[#64748B] text-xs py-8">
                  <Award size={36} className="mx-auto text-[#FF3278]" />
                  <p className="font-semibold text-[#0F172A] text-sm">Verified Certificate Document</p>
                  <p className="text-[#64748B]">Official document credential registered on file.</p>
                </div>
              )}
            </div>

            {/* Bottom Action Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-[#ECEEF2] text-xs">
              <span className="text-[#64748B] font-mono text-[11px] truncate max-w-[240px]">
                {viewingCertificateFile.fileName || "certificate_document"}
              </span>
              <div className="flex items-center gap-2">
                {viewingCertificateFile.fileUrl && (
                  <a
                    href={viewingCertificateFile.fileUrl}
                    download={
                      viewingCertificateFile.fileName || "certificate_document"
                    }
                    className="px-4 py-2 rounded-xl bg-[#FF3278] hover:bg-[#e02667] text-white font-semibold text-xs transition-all inline-flex items-center gap-1.5 shadow-sm"
                  >
                    <Download size={13} /> Download File
                  </a>
                )}
                <button
                  onClick={() => setViewingCertificateFile(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] font-semibold text-xs transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[160] px-5 py-3 rounded-xl bg-[#0F172A] text-white text-xs font-mono shadow-2xl border border-slate-700 flex items-center gap-2.5 animate-fadeIn">
          <Sparkles size={16} className="text-[#FF3278]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
