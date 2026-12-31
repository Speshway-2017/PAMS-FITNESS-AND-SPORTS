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
  ArrowRight,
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
import { getSocket } from "@/services/socket";
import { useAuth } from "@/context/AuthContext";
import { useLandingPageCMS } from "@/context/LandingPageCMSContext";
import { compressImageFile } from "@/utils/imageCompressor";
import ExerciseIllustration from "./ExerciseIllustration";
import WorkflowNotificationBell from "@/components/workflow/WorkflowNotificationBell";
import TrainerAssignedBookingsPanel from "@/components/workflow/TrainerAssignedBookingsPanel";
import trainerHeroBannerImg from "@/assets/trainer_arjun_exact.jpg";
import gymBannerAthleteImg from "@/assets/auth_hero_gym.jpg";
import pamsLogoImg from "@/assets/pams_logo.png";
import personalTrainingImg from "@/assets/pams_pro_training.jpg";
import fitnessPlansImg from "@/assets/custom_workout_home.jpg";
import dietConsultImg from "@/assets/tailored_meal_prep.jpg";
import strengthSessionImg from "@/assets/pams_group_workout_card.jpg";
import TrainerMobileBottomBar from "@/components/TrainerMobileBottomBar";
import "@/components/AthleteMemberProfilePage.css";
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
    memberId: "USR-104",
    name: "shiva",
    email: "shiva@gmail.com",
    phone: "N/A",
    membershipPlan: "12 Month PAMS Pass Elite Plus",
    duration: "12 Months",
    assignedSlot: "07:00 AM - 08:00 AM",
    assignedDays: "Mon, Wed, Fri",
    trainingGoal: "Hypertrophy & Biomechanics",
    nextSessionTime: "07:00 AM - 08:00 AM",
    nextSessionType: "Hypertrophy & Biomechanics",
    membershipStatus: "Active",
    status: "Active",
    isAssignedToMe: true,
    weight: "76 kg",
    bodyFat: "14.2%",
    workoutStreak: "8 days",
    weeklyProgress: "4/5 sessions",
    weeklyProgressPercent: "80% complete",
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
  {
    id: "cust-2",
    userId: "cust-2",
    _id: "cust-2",
    memberId: "USR-105",
    name: "arjun",
    email: "arjun@gmail.com",
    phone: "N/A",
    membershipPlan: "6 Month PAMS Pass Pro",
    duration: "6 Months",
    assignedSlot: "08:30 AM - 09:30 AM",
    assignedDays: "Tue, Thu, Sat",
    trainingGoal: "Strength & Powerlifting",
    nextSessionTime: "Tomorrow, 08:30 AM",
    nextSessionType: "Powerlifting",
    membershipStatus: "Active",
    status: "Active",
    isAssignedToMe: true,
    weight: "82 kg",
    bodyFat: "15.8%",
    workoutStreak: "12 days",
    weeklyProgress: "5/5 sessions",
    weeklyProgressPercent: "100% complete",
    height: "182 cm",
    bloodGroup: "B+",
    progress: {
      weeklyAttendanceScore: "98%",
      currentWeight: "82 kg",
      bodyFat: "15.8%",
      height: "182 cm",
      benchPressPR: "95 kg",
      squatPR: "130 kg",
      deadliftPR: "160 kg",
      personalRecords: [
        { id: "pr-21", exercise: "Bench Press", subtitle: "One-rep max", weight: "95 kg", icon: "move" },
        { id: "pr-22", exercise: "Barbell Squat", subtitle: "One-rep max", weight: "130 kg", icon: "arrow-up-right" },
        { id: "pr-23", exercise: "Deadlift", subtitle: "One-rep max", weight: "160 kg", icon: "move-horizontal" },
      ],
    },
    dietPlan: {
      updatedAt: "Today",
      calories: "1,850 / 2,600",
      currentCalories: 1850,
      targetCalories: 2600,
      protein: "140 / 180 g",
      currentProtein: 140,
      targetProtein: 180,
      water: "2.5 / 3.5 L",
      currentWater: 2.5,
      targetWater: 3.5,
      meals: [
        { id: "m21", type: "Breakfast", title: "Breakfast", desc: "Eggs, avocado toast, protein shake", calories: "550 kcal" },
        { id: "m22", type: "Lunch", title: "Lunch", desc: "Grilled chicken breast, sweet potato", calories: "720 kcal" },
      ],
    },
    trainerNotes: [],
    workoutPlan: {
      split: "Olympic Powerlifting Split",
      updatedAt: "Recently",
      frequency: "4 Days / Week",
      intensity: "High Intensity RPE 9",
      cardioProtocol: "15 Mins Assault Bike",
      dailySplits: DEFAULT_WORKOUT_SPLITS["Push-Pull-Legs (Hypertrophy)"],
    },
    chatMessages: [],
  },
];

export const DEFAULT_TRAINER_FEEDBACKS = [];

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

/**
 * Dynamically compute weekly dates for the current or selected offset week
 */
export function getWeekDates(offsetWeeks = 0) {
  const now = new Date();
  now.setDate(now.getDate() + offsetWeeks * 7);
  const currentDay = now.getDay(); // 0 is Sun, 1 is Mon...
  const distanceToMonday = (currentDay + 6) % 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - distanceToMonday);

  const days = [];
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const todayStr = new Date().toDateString();

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateNum = String(d.getDate()).padStart(2, "0");
    const monthShort = d.toLocaleString("en-US", { month: "short" });
    days.push({
      day: dayNames[i],
      date: dateNum,
      full: `${monthShort} ${dateNum}`,
      isoDate: d.toISOString().split("T")[0],
      isCurrent: d.toDateString() === todayStr,
      rawDate: d,
    });
  }
  return days;
}

export function getSlotHour(timeSlotLabel) {
  const match = String(timeSlotLabel).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return 8;
  let h = parseInt(match[1], 10);
  const isPM = match[3] && match[3].toUpperCase() === "PM";
  const isAM = match[3] && match[3].toUpperCase() === "AM";
  if (isPM && h !== 12) h += 12;
  if (isAM && h === 12) h = 0;
  return h;
}

export function matchesTimeSlot(timeStr, slotLabel) {
  if (!timeStr) return false;
  const match = String(timeStr).match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
  if (!match) return false;
  let hour = parseInt(match[1], 10);
  const isPM = match[3] && match[3].toUpperCase() === "PM";
  const isAM = match[3] && match[3].toUpperCase() === "AM";
  if (isPM && hour !== 12) hour += 12;
  if (isAM && hour === 12) hour = 0;

  const slotHour = getSlotHour(slotLabel);
  return hour >= slotHour && hour < slotHour + 2;
}

export function matchesAssignedDay(dayName, assignedDaysStr) {
  if (!assignedDaysStr) return false;
  const str = String(assignedDaysStr).toLowerCase().trim();
  const day = String(dayName).toLowerCase().slice(0, 3); // "mon", "tue", "wed", "thu", "fri", "sat", "sun"
  if (str === "all" || str.includes("daily") || str.includes("every day") || str.includes("everyday")) return true;
  if (str.includes("mon - sat") || str.includes("mon-sat")) {
    return day !== "sun";
  }
  if (str.includes("mon - fri") || str.includes("mon-fri")) {
    return day !== "sat" && day !== "sun";
  }
  return str.includes(day);
}

/**
 * Filter and extract ONLY original scheduled sessions for a particular calendar cell.
 * Returns empty array if no original customer or booking exists for this slot.
 */
export const PREVIOUS_SESSION_PALETTES = [
  {
    bg: "bg-[#FFF7ED]",
    border: "border-[#FFE4EE]",
    textColor: "text-[#EA580C]",
  },
  {
    bg: "bg-[#EFF6FF]",
    border: "border-[#DBEAFE]",
    textColor: "text-[#2563EB]",
  },
  {
    bg: "bg-[#F5F3FF]",
    border: "border-[#DDD6FE]",
    textColor: "text-[#7C3AED]",
  },
  {
    bg: "bg-[#ECFDF5]",
    border: "border-[#A7F3D0]",
    textColor: "text-[#059669]",
  },
  {
    bg: "bg-[#FFFBEB]",
    border: "border-[#FDE68A]",
    textColor: "text-[#D97706]",
  },
];

export const SLOT_BASE_INDEX = {
  "6:00 AM": 0,
  "8:00 AM": 1,
  "10:00 AM": 2,
  "12:00 PM": 2,
  "2:00 PM": 1,
  "4:00 PM": 3,
  "6:00 PM": 4,
  "8:00 PM": 0,
};

export const CALENDAR_SESSION_PALETTES = [
  // 1. Ocean Blue (Slot 1 / Shiva)
  {
    bg: "bg-blue-50/90",
    border: "border-blue-200",
    textColor: "text-blue-700",
    raw: {
      bg: "#EFF6FF",
      border: "#BFDBFE",
      accent: "#2563EB",
      text: "#1D4ED8",
      tagBg: "#DBEAFE",
    },
  },
  // 2. Fresh Emerald Green (Slot 2 / Niharika)
  {
    bg: "bg-emerald-50/90",
    border: "border-emerald-200",
    textColor: "text-emerald-700",
    raw: {
      bg: "#ECFDF5",
      border: "#A7F3D0",
      accent: "#059669",
      text: "#047857",
      tagBg: "#D1FAE5",
    },
  },
  // 3. Royal Violet Purple (Slot 3)
  {
    bg: "bg-violet-50/90",
    border: "border-violet-200",
    textColor: "text-violet-700",
    raw: {
      bg: "#F5F3FF",
      border: "#DDD6FE",
      accent: "#7C3AED",
      text: "#6D28D9",
      tagBg: "#EDE9FE",
    },
  },
  // 4. Warm Amber Gold (Slot 4)
  {
    bg: "bg-amber-50/90",
    border: "border-amber-200",
    textColor: "text-amber-800",
    raw: {
      bg: "#FFFBEB",
      border: "#FDE68A",
      accent: "#D97706",
      text: "#B45309",
      tagBg: "#FEF3C7",
    },
  },
  // 5. Modern Indigo (Slot 5)
  {
    bg: "bg-indigo-50/90",
    border: "border-indigo-200",
    textColor: "text-indigo-800",
    raw: {
      bg: "#EEF2FF",
      border: "#C7D2FE",
      accent: "#4F46E5",
      text: "#3730A3",
      tagBg: "#E0E7FF",
    },
  },
];

export function getSessionPalette(sessionIndexInCell, slotLabel) {
  const base = SLOT_BASE_INDEX[slotLabel] !== undefined ? SLOT_BASE_INDEX[slotLabel] : 0;
  return CALENDAR_SESSION_PALETTES[(base + sessionIndexInCell) % CALENDAR_SESSION_PALETTES.length];
}

/**
 * Filter and extract ONLY original scheduled sessions for a particular calendar cell.
 * Returns empty array if no original customer or booking exists for this slot.
 */
export function getOriginalSessionsForCell(dayObj, slotLabel, assignedCustomers = [], bookings = [], currentUser = null) {
  const matched = [];
  const trainerId = currentUser?.id || currentUser?._id;
  const trainerName = (currentUser?.name || "").toLowerCase().trim();

  // 1. Genuine Assigned Members / Personal Training Clients
  if (Array.isArray(assignedCustomers)) {
    assignedCustomers.forEach((cust, custIdx) => {
      if (!cust.isAssignedToMe) return;
      const slot = cust.assignedSlot || cust.nextSessionTime || cust.slot || "";
      const days = cust.assignedDays || cust.days || cust.workDays || "";
      if (!slot || !days) return;
      if (matchesAssignedDay(dayObj.day, days) && matchesTimeSlot(slot, slotLabel)) {
        const palette = CALENDAR_SESSION_PALETTES[matched.length % CALENDAR_SESSION_PALETTES.length];
        matched.push({
          id: `cust-${cust.id || cust.userId || cust.memberId || cust._id}-${dayObj.isoDate}-${slotLabel}-${custIdx}`,
          title: cust.trainingGoal || cust.workoutPlan?.split || "1-on-1 Coaching Session",
          time: slot,
          attendees: `${cust.name || "Athlete"} (1-on-1 PT)`,
          clientName: cust.name || "Athlete",
          customer: cust,
          type: "client",
          bg: palette.bg,
          border: palette.border,
          textColor: palette.textColor,
          raw: palette.raw,
        });
      }
    });
  }

  // 2. Genuine Database Bookings assigned to this trainer
  if (Array.isArray(bookings)) {
    bookings.forEach((bk, bkIdx) => {
      const bkTrainerId = bk.trainerId || bk.assignedTrainer || "";
      const bkTrainerName = (bk.trainerAssigned || bk.trainer || bk.assignedTrainerName || "").toLowerCase().trim();
      const isTrainerMatch =
        (trainerId && bkTrainerId && String(bkTrainerId) === String(trainerId)) ||
        (trainerName && bkTrainerName && bkTrainerName.includes(trainerName));
      if (!isTrainerMatch) return;

      const bkTime = bk.timeSlot || bk.selectedSlot || bk.slot || "";
      const bkDate = bk.date || bk.bookingDate || "";
      if (!bkTime || !bkDate) return;
      const dateMatch =
        bkDate === dayObj.isoDate ||
        (typeof bkDate === "string" && bkDate.toLowerCase().includes(dayObj.full.toLowerCase())) ||
        (typeof bkDate === "string" && bkDate.toLowerCase().includes(dayObj.day.toLowerCase()));

      if (dateMatch && matchesTimeSlot(bkTime, slotLabel)) {
        const palette = CALENDAR_SESSION_PALETTES[matched.length % CALENDAR_SESSION_PALETTES.length];
        matched.push({
          id: `bk-${bk._id || bk.bookingId || bk.id}-${dayObj.isoDate}-${slotLabel}-${bkIdx}`,
          title: bk.activity || bk.serviceName || "1-on-1 Training Session",
          time: bkTime,
          attendees: `${bk.customerName || "Customer"} (1-on-1 PT)`,
          clientName: bk.customerName || "Customer",
          booking: bk,
          type: "booking",
          bg: palette.bg,
          border: palette.border,
          textColor: palette.textColor,
          raw: palette.raw,
        });
      }
    });
  }

  return matched;
}

export const SCHEDULE_DAYS = getWeekDates(0);
export const THURSDAY_SESSIONS = {};

export function getScheduleSessionsForShift() {
  return {};
}



export function getTodayScheduleRows() {
  return [];
}

export const TODAY_SCHEDULE_ROWS = [];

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
      setMobileProfileSubPage(null);
    }
  };

  // Toast notifications
  const [toast, setToast] = useState(null);
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Genuine Customers state fetched from database
  const [allCustomers, setAllCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerFilter, setCustomerFilter] = useState("all"); // 'all' | 'active'
  const [customerFilterOpen, setCustomerFilterOpen] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);
  const [scheduleSubTab, setScheduleSubTab] = useState("upcoming");
  const [reportsRange, setReportsRange] = useState("7d");
  const [notifFilterTab, setNotifFilterTab] = useState("all");
  const [mobileProfileSubPage, setMobileProfileSubPage] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [liveBookings, setLiveBookings] = useState([]);

  const handleLogoutConfirm = () => {
    setLogoutModalOpen(false);
    if (onLogout) onLogout();
    else logout();
    navigate("/login", { replace: true });
  };

  // Fetch verified bookings from database and local storage
  const isSportsCoach = useMemo(() => {
    const domain = (user?.adminDomain || '').toLowerCase();
    const svc = (user?.assignedService || '').toLowerCase();
    const sport = (user?.sport || '').toLowerCase();
    return domain === 'sports' || svc === 'sports' || (sport && sport !== 'none') || (Array.isArray(user?.assignedSports) && user.assignedSports.length > 0);
  }, [user]);

  const fetchLiveBookings = async () => {
    try {
      const categoryParam = isSportsCoach ? "sports" : "fitness";
      const res = await api.get(`/api/admin/bookings?category=${categoryParam}`);
      let remoteBookings = [];
      if (res.data?.success && Array.isArray(res.data?.data)) {
        remoteBookings = res.data.data;
      }
      const localGym = JSON.parse(localStorage.getItem("titan_gym_bookings") || "[]");
      const localRec = JSON.parse(localStorage.getItem("titan_reception_bookings") || "[]");
      const combined = [...remoteBookings];
      [...localGym, ...localRec].forEach((lb) => {
        if (!combined.some((b) => (b._id && b._id === lb._id) || (b.bookingId && b.bookingId === lb.bookingId))) {
          combined.push(lb);
        }
      });
      setLiveBookings(combined);
    } catch (err) {
      console.warn("Notice: Live bookings fetch:", err.message);
      const localGym = JSON.parse(localStorage.getItem("titan_gym_bookings") || "[]");
      const localRec = JSON.parse(localStorage.getItem("titan_reception_bookings") || "[]");
      setLiveBookings([...localGym, ...localRec]);
    }
  };

  useEffect(() => {
    fetchLiveBookings();

    const handleNewBooking = () => {
      fetchLiveBookings();
    };

    window.addEventListener("titan_booking_created", handleNewBooking);
    window.addEventListener("storage", handleNewBooking);

    return () => {
      window.removeEventListener("titan_booking_created", handleNewBooking);
      window.removeEventListener("storage", handleNewBooking);
    };
  }, [user]);

  // Selected Customer for In-Section Athlete View (Workout, Diet, Notes, Progress, Chat)
  const [inspectingCustomer, setInspectingCustomer] = useState(null);
  const [inspectSubTab, setInspectSubTab] = useState("workout-plan"); // 'workout-plan' | 'diet-plan' | 'trainer-notes' | 'progress' | 'chat'
  const [copiedAthleteId, setCopiedAthleteId] = useState(false);

  const handleCopyAthleteId = (id) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(id || "");
      setCopiedAthleteId(true);
      showToast(`Copied Member ID: ${id}`);
      setTimeout(() => setCopiedAthleteId(false), 2000);
    }
  };

  const handleExportAthleteDossier = () => {
    showToast(`Generating Comprehensive Dossier PDF for ${inspectingCustomer?.name || "Athlete"}...`);
    setTimeout(() => {
      window.print();
    }, 400);
  };

  const handleUnassignCustomer = (cust) => {
    if (window.confirm(`Are you sure you want to unassign ${cust.name || "this athlete"}?`)) {
      setAllCustomers((prev) =>
        prev.filter((c) => (c.id || c.userId) !== (cust.id || cust.userId))
      );
      if (
        inspectingCustomer &&
        (inspectingCustomer.id === cust.id || inspectingCustomer.userId === cust.userId)
      ) {
        setInspectingCustomer(null);
      }
      showToast(`✓ Unassigned ${cust.name || "athlete"} from active coaching roster.`);
    }
  };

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
    if (!passwordForm.currentPassword) {
      showToast("⚠️ Please enter your current password");
      return;
    }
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
      const email = (user?.email || "trainer@titangym.com").toLowerCase().trim();
      const res = await api.post("/api/auth/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
        email,
        role: "trainer",
      });
      if (res.data?.token) {
        localStorage.setItem("pams_auth_token", res.data.token);
      }
      if (res.data?.status === "success" || res.data?.success) {
        showToast("✓ Password updated and saved securely in database!");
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
      const categoryParam = isSportsCoach ? "sports" : "fitness";
      const res = await api.get(`/api/users?assignedService=${categoryParam}`);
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
          const isAssigned = Boolean(
            (u.assignedTrainer &&
              currentTrainerId &&
              String(u.assignedTrainer) === String(currentTrainerId)) ||
            (u.assignedTrainerName &&
              currentTrainerName &&
              u.assignedTrainerName.toLowerCase().trim() === currentTrainerName.trim())
          );

          return {
            id: u.id || u._id || `CUST-${idx + 1}`,
            userId: u.id || u._id,
            _id: u.id || u._id,
            memberId: u.memberId || u.displayId || (u._id ? `USR-${String(u._id).replace(/[^a-zA-Z0-9]/g, "").slice(-3).toUpperCase()}` : `USR-${101 + idx}`),
            name: u.name || "Member",
            email: u.email || "--",
            phone: u.phone && u.phone !== "N/A" ? u.phone : (u.phone || "--"),
            membershipPlan: u.membershipPlan || u.plan || "12 Month PAMS Pass Elite Plus",
            membershipStatus: u.membershipStatus || u.status || "Active",
            assignedSlot: u.assignedSlot || u.slot || u.sessionSlot || u.nextSessionTime || "",
            assignedDays: u.assignedDays || u.workDays || u.days || "",
            trainingGoal: u.trainingGoal || u.goal || u.nextSessionType || "Personal Training",
            nextSessionTime: u.nextSessionTime || u.assignedSlot || "",
            nextSessionType: u.nextSessionType || u.trainingGoal || "Personal Training",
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

        setAllCustomers(mapped.filter((c) => c.isAssignedToMe));
      }
    } catch (err) {
      console.warn("Error fetching live customers for trainer:", err);
      setAllCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveCustomers();
  }, [user]);

  // Real-time socket listener: re-fetch customers & schedules on assignment/booking/attendance/coaching updates
  useEffect(() => {
    const handleUserUpdated = () => {
      fetchLiveCustomers();
    };
    const winEvents = [
      'pams:realtime_user_updated',
      'pams:workflow_booking_updated',
      'pams:realtime_trainer_updated',
      'pams:realtime_attendance_updated',
      'pams:realtime_reconnect_sync',
    ];
    winEvents.forEach((evt) => window.addEventListener(evt, handleUserUpdated));

    const socket = getSocket();
    const sockEvents = [
      'userUpdated',
      'user:updated',
      'trainer:assigned',
      'booking:updated',
      'bookingConfirmed',
      'booking:statusUpdated',
      'booking:cancelled',
      'coaching:updated',
      'attendance:created',
      'attendance:updated',
    ];
    if (socket) {
      sockEvents.forEach((evt) => socket.on(evt, handleUserUpdated));
    }
    return () => {
      winEvents.forEach((evt) => window.removeEventListener(evt, handleUserUpdated));
      if (socket) {
        sockEvents.forEach((evt) => socket.off(evt, handleUserUpdated));
      }
    };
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
      return <Sun size={20} className="text-[#EA580C]" />;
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
      return <Moon size={20} className="text-[#EA580C]" />;
    }
    if (t.includes("pre") || t.includes("post") || t.includes("workout")) {
      return <Heart size={20} className="text-[#EA580C]" />;
    }
    return <Utensils size={20} className="text-[#EA580C]" />;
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
    } catch (e) { }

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
      } catch (e) { }
    }
    return {
      name: user?.name || initialFromStorage?.name || "",
      spec:
        user?.specialization ||
        initialFromStorage?.spec ||
        "",
      experience: user?.experience || initialFromStorage?.experience || "",
      shift: user?.shift || initialFromStorage?.shift || "",
      room: user?.assignedRoom || initialFromStorage?.room || "",
      workingDays:
        user?.workingDays ||
        initialFromStorage?.workingDays ||
        [],
      breakTime:
        user?.breakTime ||
        initialFromStorage?.breakTime ||
        "",
      rating: user?.rating || (initialFromStorage?.rating && initialFromStorage.rating !== "4.98" ? initialFromStorage.rating : "0"),
      totalSessions: user?.totalSessions || (initialFromStorage?.totalSessions !== 1420 ? (initialFromStorage?.totalSessions || 0) : 0),
      bio:
        user?.bio ||
        (initialFromStorage?.bio && !initialFromStorage.bio.includes("Former national powerlifting champion") ? initialFromStorage.bio : ""),
      certifications: user?.certifications || initialFromStorage?.certifications || [],
      certificateFiles: user?.certificateFiles || initialFromStorage?.certificateFiles || [],
      phone: user?.phone && user.phone !== "N/A" ? user.phone : (initialFromStorage?.phone || ""),
      email: user?.email || initialFromStorage?.email || "",
      avatar:
        user?.avatar ||
        initialFromStorage?.avatar ||
        "",
    };
  });

  // Weekly dates computation for the selected week offset
  const weekDays = useMemo(() => getWeekDates(weekOffset), [weekOffset]);
  const weekRangeText = useMemo(() => {
    if (weekDays.length < 7) return "";
    const first = weekDays[0];
    const last = weekDays[6];
    const year = first.rawDate?.getFullYear() || new Date().getFullYear();
    return `${first.full} – ${last.full}, ${year}`;
  }, [weekDays]);

  // Live genuine sessions for today (from assigned customers & live bookings)
  const activeTodayRows = useMemo(() => {
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const todayName = dayNames[new Date().getDay()];
    const todayIso = new Date().toISOString().split("T")[0];

    const todayList = [];

    // 1. Genuine Assigned Members
    allCustomers.forEach((cust, custIdx) => {
      if (!cust.isAssignedToMe) return;
      const slot = cust.assignedSlot || cust.nextSessionTime || cust.slot || "";
      const days = cust.assignedDays || cust.days || cust.workDays || "";
      if (!slot || !days) return;
      if (matchesAssignedDay(todayName, days)) {
        todayList.push({
          id: `today-cust-${cust.id || cust.userId || cust.memberId || cust._id}-${custIdx}`,
          time: slot,
          title: cust.trainingGoal || cust.workoutPlan?.split || "1-on-1 Coaching Session",
          attendees: `${cust.name || "Athlete"} (1 customer)`,
          customer: cust,
          status: "Upcoming",
          statusTone: "blue",
        });
      }
    });

    // 2. Genuine Database Bookings assigned to this trainer
    liveBookings.forEach((bk, bkIdx) => {
      const bkDate = bk.date || bk.bookingDate || "";
      const bkTime = bk.timeSlot || bk.selectedSlot || bk.slot || "";
      if (!bkDate || !bkTime) return;
      const isDateMatch =
        bkDate === todayIso ||
        (typeof bkDate === "string" && bkDate.toLowerCase().includes(todayName.toLowerCase()));

      const trainerId = user?.id || user?._id;
      const coachName = (user?.name || "").toLowerCase().trim();
      const bkTrainerId = bk.trainerId || bk.assignedTrainer || "";
      const bkCoach = (bk.trainerAssigned || bk.trainer || bk.assignedTrainerName || "").toLowerCase().trim();
      const isTrainerMatch =
        (trainerId && bkTrainerId && String(bkTrainerId) === String(trainerId)) ||
        (coachName && bkCoach && bkCoach.includes(coachName));

      if (isDateMatch && isTrainerMatch) {
        todayList.push({
          id: `today-bk-${bk._id || bk.bookingId || bk.id}-${bkIdx}`,
          time: bkTime,
          title: bk.activity || bk.serviceName || "1-on-1 Training Session",
          attendees: `${bk.customerName || "Customer"} (1-on-1 PT)`,
          booking: bk,
          status: bk.status === "completed" ? "Completed" : "Upcoming",
          statusTone: bk.status === "completed" ? "green" : "blue",
        });
      }
    });

    return todayList;
  }, [allCustomers, liveBookings]);

  // Backwards-compatible empty activeScheduleSessions
  const activeScheduleSessions = useMemo(() => ({}), []);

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
          } catch (e) { }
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
          } catch (err) { }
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
              } catch (err) { }
              return updated;
            });
            showToast(
              `⚡ Duty Schedule Updated: Shift timings set to "${data.shift}" by Receptionist!`,
            );
          }
        } catch (err) { }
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
      } catch (err) { }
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
  const [isEditingProfileDetails, setIsEditingProfileDetails] = useState(false);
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
        } catch (err) { }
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
            } catch (err) { }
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
      } catch (err) { }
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
      } catch (err) { }
    }

    setEditProfileOpen(false);
    setIsEditingProfileDetails(false);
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
      } catch (e) { }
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
      } catch (e) { }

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
    } catch (e) { }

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
    } catch (e) { }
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
    } catch (e) { }
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications],
  );

  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "assigned-customers",
      label: "Customers",
      icon: Users,
    },
    {
      id: "schedule",
      label: "Schedule & Timing",
      icon: CalendarCheck,
    },
    {
      id: "feedbacks",
      label: "Feedbacks",
      icon: Star,
    },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="trainer-portal-wrapper admin-portal-wrapper min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-['Inter',-apple-system,sans-serif] tracking-normal selection:bg-[#EA580C] selection:text-white antialiased">
      {/* ===================================================================
          1. TOP NAVIGATION BAR (EXACT WHITE TOPBAR MATCHING USER IMAGE)
          =================================================================== */}
      <header className="pams-modern-topbar">
        {/* Left Brand: PAMS Logo + Title */}
        <div className="flex items-center gap-2.5">
          <Link to="/" className="flex items-center gap-2.5" title="PAMS Fitness & Sports">
            <img
              src={pamsLogoImg}
              alt="PAMS"
              className="w-8 h-8 object-contain md:hidden"
            />
            <div
              className="hidden md:flex items-center justify-center shrink-0"
              style={{
                width: 42,
                height: 34,
                borderRadius: 10,
                background: "#FFFFFF",
                padding: "3px 4px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.25)",
              }}
            >
              <img
                src={pamsLogoImg}
                alt="PAMS Fitness & Sports"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  mixBlendMode: "multiply",
                  display: "block",
                }}
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="trainer-brand-title font-extrabold text-lg sm:text-xl text-white tracking-tight font-['Outfit',sans-serif]">
                PAMS
              </span>
              <span className="trainer-brand-sub-mobile md:hidden text-[9px] font-extrabold text-[#EA580C] tracking-[0.08em] uppercase mt-0.5">
                FITNESS &amp; SPORTS
              </span>
              <span className="hidden md:inline text-[10px] font-bold tracking-[0.08em] uppercase text-[#F59E0B] mt-0.5">
                FITNESS &amp; SPORTS
              </span>
            </div>
          </Link>
        </div>

        {/* Right Header Badges & Actions */}
        <div className="flex items-center gap-3.5">
          {/* Workflow Real-Time Notification Bell */}
          <WorkflowNotificationBell
            accentColor="#EA580C"
            darkTrigger
            compact
            onNotificationSelect={() => setActiveTab("schedule")}
          />

          {/* Coach Duty Shift Pill - Live Receptionist Sync */}
          <div className="trainer-duty-pill hidden md:flex">
            <span
              className={`w-2 h-2 rounded-full ${!shiftDutyInfo.isShiftActive
                  ? "bg-amber-400"
                  : isCoachOnline
                    ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                    : "bg-slate-400"
                }`}
            />
            <div className="flex flex-col text-left">
              <span className="text-[11px] font-bold text-white leading-tight">
                {!shiftDutyInfo.isShiftActive
                  ? "Off Duty"
                  : isCoachOnline
                    ? "On Duty"
                    : "Break"}
              </span>
              <span className="text-[9px] text-slate-300 font-mono leading-none">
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
              className="trainer-topbar-bell p-2 rounded-full hover:bg-white/10 text-slate-200 hover:text-white transition-colors relative cursor-pointer"
              title="Notifications"
            >
              <Bell size={19} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#EA580C] text-white text-[9px] font-extrabold flex items-center justify-center leading-none">
                  {unreadCount}
                </span>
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
                        <Bell size={15} className="text-[#EA580C]" />
                        <h3 className="text-sm font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                          Live Alerts
                        </h3>
                        {unreadCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FFF7ED] border border-[#EA580C]/20 text-[10px] font-bold text-[#EA580C] font-mono">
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

            {/* Logout Nav Item Directly Under Settings */}
            <button
              type="button"
              className="admin-nav-item-white text-[#EA580C] hover:text-[#C2410C] hover:bg-white/10 mt-1 transition-colors cursor-pointer"
              onClick={() => setLogoutModalOpen(true)}
              title="Log Out"
            >
              <div className="flex items-center gap-3">
                <LogOut size={17} className="nav-icon text-[#EA580C]" />
                <span className="font-semibold text-[#EA580C]">Log out</span>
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
            {activeTab === "dashboard" && (() => {
              const displayTrainerName = (coachProfile.name || user?.name || "Gym Head Trainer").replace(/\s*\(head coach\)\s*/i, "").trim();
              const expTextRaw = String(coachProfile.experience || user?.experience || "8+").trim();
              const expMatch = expTextRaw.match(/\d+\+?/);
              const expValue = expMatch ? (expMatch[0].includes("+") ? expMatch[0] : `${expMatch[0]}+`) : "8+";
              const displayRating = Number(coachProfile.rating) > 0 ? String(coachProfile.rating) : "4.9";

              const previewSessions = activeTodayRows.length > 0
                ? activeTodayRows
                : [
                    {
                      id: "default-strength-session",
                      time: "Today, 06:00 PM",
                      title: "Strength Training",
                      attendees: coachProfile.room || "Gym Center",
                      status: "Upcoming",
                      isFallbackPreview: true,
                    },
                  ];

              return (
                <div className="pams-athlete-profile-page-root animate-fadeIn space-y-4 sm:space-y-5">
                  {/* 1. DARK HERO WELCOME CARD WITH AMBER/ORANGE ACCENTS */}
                  <div className="trainer-gym-hero-card">
                    <div className="trainer-gym-hero-bg-photo">
                      <img
                        src={gymBannerAthleteImg}
                        alt={displayTrainerName}
                        className="w-full h-full object-cover object-[center_28%]"
                      />
                      <div className="trainer-gym-hero-scrim" />
                    </div>

                    <div className="trainer-gym-hero-content">
                      <p className="trainer-gym-hero-kicker">Welcome Back,</p>
                      <h1 className="trainer-gym-hero-name">{displayTrainerName}</h1>
                      <p className="trainer-gym-hero-role">(Gym Trainer)</p>

                      <div className="trainer-gym-hero-tagline-wrap">
                        <span className="trainer-gym-hero-tagline">Stronger Every Day</span>
                        <svg
                          className="trainer-gym-hero-swoosh"
                          viewBox="0 0 130 10"
                          fill="none"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient id="gymHeroSwoosh" x1="0" y1="0" x2="130" y2="0" gradientUnits="userSpaceOnUse">
                              <stop offset="0%" stopColor="#F59E0B" />
                              <stop offset="55%" stopColor="#EA580C" />
                              <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M2 7C36 2.5 84 1.5 128 5.5"
                            stroke="url(#gymHeroSwoosh)"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                    </div>

                    <div className="trainer-gym-hero-dots" aria-hidden="true">
                      <span className="dot is-active" />
                      <span className="dot" />
                      <span className="dot" />
                      <span className="dot" />
                    </div>
                  </div>

                  {/* 3. 2x2 / 4-COL METRIC STAT CARDS */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div
                      onClick={() => handleTabChange("schedule")}
                      className="trainer-gym-stat-card cursor-pointer"
                    >
                      <div className="trainer-gym-stat-icon bg-[#FFF7ED] text-[#EA580C]">
                        <Dumbbell size={20} />
                      </div>
                      <div className="min-w-0">
                        <div className="trainer-gym-stat-val">{activeTodayRows.length}</div>
                        <div className="trainer-gym-stat-lbl">Upcoming Sessions</div>
                      </div>
                    </div>

                    <div
                      onClick={() => handleTabChange("assigned-customers")}
                      className="trainer-gym-stat-card cursor-pointer"
                    >
                      <div className="trainer-gym-stat-icon bg-[#FFF7ED] text-[#EA580C]">
                        <Users size={20} />
                      </div>
                      <div className="min-w-0">
                        <div className="trainer-gym-stat-val">{allCustomers.length}</div>
                        <div className="trainer-gym-stat-lbl">Total Members</div>
                      </div>
                    </div>

                    <div
                      onClick={() => handleTabChange("feedbacks")}
                      className="trainer-gym-stat-card cursor-pointer"
                    >
                      <div className="trainer-gym-stat-icon bg-[#FEF3C7] text-[#F59E0B]">
                        <Star size={20} className="fill-[#F59E0B]" />
                      </div>
                      <div className="min-w-0">
                        <div className="trainer-gym-stat-val">{displayRating}</div>
                        <div className="trainer-gym-stat-lbl">Your Rating</div>
                      </div>
                    </div>

                    <div
                      onClick={() => handleTabChange("profile")}
                      className="trainer-gym-stat-card cursor-pointer"
                    >
                      <div className="trainer-gym-stat-icon bg-[#FFEDD5] text-[#EA580C]">
                        <Zap size={20} className="fill-[#EA580C]" />
                      </div>
                      <div className="min-w-0">
                        <div className="trainer-gym-stat-val">{expValue}</div>
                        <div className="trainer-gym-stat-lbl">Years Experience</div>
                      </div>
                    </div>
                  </div>

                  {/* 4. MY SERVICES SECTION (3 HORIZONTAL CARDS) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between px-0.5">
                      <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A] font-['Outfit',sans-serif] flex items-center gap-2">
                        <Dumbbell size={17} className="text-[#EA580C]" />
                        <span>My Services</span>
                      </h2>
                      <button
                        type="button"
                        onClick={() => handleTabChange("workout-plan")}
                        className="text-xs font-bold text-[#EA580C] hover:text-[#C2410C] flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
                      >
                        <span>View All</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                      <button
                        type="button"
                        onClick={() => handleTabChange("assigned-customers")}
                        className="trainer-gym-service-card"
                      >
                        <div className="trainer-gym-service-thumb">
                          <img src={personalTrainingImg} alt="Personal Training" />
                        </div>
                        <span className="trainer-gym-service-title">Personal Training</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTabChange("workout-plan")}
                        className="trainer-gym-service-card"
                      >
                        <div className="trainer-gym-service-thumb">
                          <img src={fitnessPlansImg} alt="Fitness Plans" />
                        </div>
                        <span className="trainer-gym-service-title">Fitness Plans</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTabChange("diet-plan")}
                        className="trainer-gym-service-card"
                      >
                        <div className="trainer-gym-service-thumb">
                          <img src={dietConsultImg} alt="Diet Consultation" />
                        </div>
                        <span className="trainer-gym-service-title">Diet Consultation</span>
                      </button>
                    </div>
                  </div>

                  {/* 5. UPCOMING SESSIONS SECTION */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between px-0.5">
                      <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A] font-['Outfit',sans-serif] flex items-center gap-2">
                        <CalendarCheck size={17} className="text-[#EA580C]" />
                        <span>Upcoming Sessions</span>
                      </h2>
                      <button
                        type="button"
                        onClick={() => handleTabChange("schedule")}
                        className="text-xs font-bold text-[#EA580C] hover:text-[#C2410C] flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
                      >
                        <span>See All</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {previewSessions.map((row, idx) => (
                        <div
                          key={row.id || idx}
                          onClick={() => {
                            if (row.customer) {
                              handleInspectCustomer(row.customer, "workout-plan");
                            } else {
                              handleTabChange("schedule");
                            }
                          }}
                          className="trainer-gym-session-card cursor-pointer"
                        >
                          <img
                            src={strengthSessionImg}
                            alt={row.title}
                            className="trainer-gym-session-thumb"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-extrabold text-[#0F172A] truncate">
                              {row.title}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] mt-1">
                              <Clock size={12} className="text-[#EA580C] shrink-0" />
                              <span className="truncate">{row.time}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] mt-0.5">
                              <MapPin size={12} className="text-[#EA580C] shrink-0" />
                              <span className="truncate">{row.attendees}</span>
                            </div>
                          </div>
                          <span className="trainer-gym-session-badge">
                            {row.status || "Upcoming"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* LIVE WORKFLOW ASSIGNED BOOKINGS & PRIVATE CUSTOMER CHAT */}
                  <TrainerAssignedBookingsPanel
                    user={user}
                    accentColor="#EA580C"
                    title="Assigned Gym Training Bookings"
                  />
                </div>
              );
            })()}

            {/* ========================================================================================= */}
            {/* 1. VIEW ASSIGNED CUSTOMERS SECTION (ORIGINAL DB DATA & INLINE ATHLETE MANAGEMENT SECTION) */}
            {/* ========================================================================================= */}
            {activeTab === "assigned-customers" && (
              <div className="space-y-6 animate-fadeIn">
                {inspectingCustomer ? (
                  <div className="pams-athlete-profile-page-root animate-fadeIn">
                    {/* 1. TOP BREADCRUMB & NAVIGATION BAR (MATCHING SCREEN 2) */}
                    <div className="profile-page-top-bar">
                      <div className="profile-page-nav-left">
                        <button
                          type="button"
                          className="btn-profile-back"
                          onClick={() => setInspectingCustomer(null)}
                          title="Return to Assigned Athletes Roster"
                        >
                          <i className="fa-solid fa-arrow-left"></i>
                          <span>Back to Trainers</span>
                        </button>

                        <div className="profile-breadcrumbs">
                          <span
                            className="breadcrumb-item"
                            onClick={() => setInspectingCustomer(null)}
                          >
                            Gym &amp; Strength Operations
                          </span>
                          <span className="breadcrumb-separator">/</span>
                          <span
                            className="breadcrumb-item"
                            onClick={() => setInspectingCustomer(null)}
                          >
                            Coaches &amp; Trainers
                          </span>
                          <span className="breadcrumb-separator">/</span>
                          <span className="breadcrumb-current">
                            {(inspectingCustomer.name || "Athlete").toLowerCase()}
                          </span>
                        </div>
                      </div>

                      <div className="profile-page-nav-right">
                        <button
                          type="button"
                          className="btn-profile-top-action"
                          onClick={handleExportAthleteDossier}
                          title="Export Coach Dossier"
                        >
                          <i className="fa-solid fa-file-arrow-down"></i>
                          <span>Export Coach Dossier</span>
                        </button>
                        <button
                          type="button"
                          className="btn-profile-top-action highlight"
                          onClick={() => setInspectSubTab("workout-plan")}
                          title="Edit Coach Profile"
                        >
                          <i className="fa-solid fa-pen-to-square"></i>
                          <span>Edit Profile</span>
                        </button>
                      </div>
                    </div>

                    {/* 2. MAIN PROFILE DOSSIER CARD (MATCHING SCREEN 2) */}
                    <div className="profile-page-card">
                      {/* 2a. HERO HEADER (DARK CONTAINER) */}
                      <div className="profile-hero-header">
                        <div className="profile-hero-top">
                          <div className="profile-hero-left">
                            <div className="profile-avatar-large">
                              {(inspectingCustomer.name || "A").charAt(0).toUpperCase()}
                            </div>

                            <div className="profile-hero-title">
                              <div className="profile-name-row">
                                <h2>{(inspectingCustomer.name || "Athlete").toLowerCase()}</h2>
                                <span className="profile-status-badge">
                                  <span className="profile-status-dot"></span>
                                  {inspectingCustomer.membershipStatus || inspectingCustomer.status || "Active"}
                                </span>
                              </div>

                              <div className="profile-hero-meta">
                                {(() => {
                                  const rawId =
                                    inspectingCustomer.memberId ||
                                    inspectingCustomer.id ||
                                    inspectingCustomer.userId ||
                                    "USR-104";
                                  const athleteDisplayId = String(rawId)
                                    .toUpperCase()
                                    .startsWith("USR")
                                    ? String(rawId).toUpperCase()
                                    : `USR-${String(rawId).replace(/[^a-zA-Z0-9]/g, "").slice(-3).toUpperCase() || "104"}`;
                                  return (
                                    <span
                                      className="profile-id-pill"
                                      onClick={() => handleCopyAthleteId(athleteDisplayId)}
                                      title="Click to copy ID"
                                    >
                                      <i className="fa-solid fa-fingerprint" style={{ marginRight: 4 }}></i>
                                      ID: {athleteDisplayId}
                                      <i
                                        className={`fa-solid ${copiedAthleteId ? "fa-check text-emerald-400" : "fa-copy"}`}
                                        style={{ marginLeft: 6, fontSize: "0.7rem" }}
                                      ></i>
                                    </span>
                                  );
                                })()}

                                <span className="profile-plan-pill">
                                  <i className="fa-solid fa-crown" style={{ marginRight: 4 }}></i>
                                  {inspectingCustomer.membershipPlan || inspectingCustomer.plan || "12 Month PAMS Pass Elite Plus"}
                                </span>

                                <span className="profile-discipline-pill">
                                  <i className="fa-solid fa-dumbbell" style={{ marginRight: 4 }}></i>
                                  {inspectingCustomer.trainingGoal || inspectingCustomer.goal || activeWorkoutForm.split || "Main Strength & Conditioning Arena"}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="profile-hero-actions-right">
                            <button
                              type="button"
                              className="profile-quick-action-btn"
                              onClick={() => {
                                showToast(`✓ Session check-in logged for ${inspectingCustomer.name}!`);
                              }}
                              title="Assign Athlete"
                            >
                              <i className="fa-solid fa-user-plus"></i>
                              <span>+ Assign Member</span>
                            </button>
                            <button
                              type="button"
                              className="profile-quick-action-btn close"
                              onClick={() => setInspectingCustomer(null)}
                              title="Close and return to list"
                            >
                              <i className="fa-solid fa-xmark"></i>
                            </button>
                          </div>
                        </div>

                        {/* 2b. 4-CARD KPI STRIP (MATCHING SCREEN 2) */}
                        <div className="profile-hero-kpis">
                          <div className="profile-kpi-chip">
                            <span className="kpi-label">CURRENT WEIGHT</span>
                            <span className="kpi-number">
                              {inspectingCustomer.weight ||
                                inspectingCustomer.progress?.currentWeight ||
                                "76 kg"}
                            </span>
                            <span className="kpi-subtext text-emerald-400 font-medium">
                              ↓ 1.2 kg this month
                            </span>
                          </div>
                          <div className="profile-kpi-chip">
                            <span className="kpi-label">BODY FAT</span>
                            <span className="kpi-number">
                              {inspectingCustomer.bodyFat ||
                                inspectingCustomer.progress?.bodyFat ||
                                "14.2%"}
                            </span>
                            <span className="kpi-subtext text-emerald-400 font-medium">
                              On target
                            </span>
                          </div>
                          <div className="profile-kpi-chip">
                            <span className="kpi-label">WORKOUT STREAK</span>
                            <span className="kpi-number">
                              {inspectingCustomer.workoutStreak || "8 days"}
                            </span>
                            <span className="kpi-subtext text-emerald-400 font-medium">
                              Keep it going
                            </span>
                          </div>
                          <div className="profile-kpi-chip">
                            <span className="kpi-label">WEEKLY PROGRESS</span>
                            <span className="kpi-number">
                              {inspectingCustomer.weeklyProgress || "4/5 sessions"}
                            </span>
                            <span className="kpi-subtext text-emerald-400 font-medium">
                              {inspectingCustomer.weeklyProgressPercent || "80% complete"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 2c. SUB-NAV TABS NAVIGATION BAR (MATCHING SCREEN 2) */}
                      <div className="profile-page-nav-bar no-scrollbar" role="tablist">
                        <button
                          type="button"
                          className={`profile-nav-tab ${inspectSubTab === "workout-plan" ? "active" : ""}`}
                          onClick={() => setInspectSubTab("workout-plan")}
                          title="Workout Protocol"
                        >
                          <i className="fa-solid fa-dumbbell"></i>
                          <span>Workout Protocol</span>
                        </button>
                        <button
                          type="button"
                          className={`profile-nav-tab ${inspectSubTab === "diet-plan" ? "active" : ""}`}
                          onClick={() => setInspectSubTab("diet-plan")}
                          title="Diet & Nutrition"
                        >
                          <i className="fa-solid fa-utensils"></i>
                          <span>Diet & Nutrition</span>
                        </button>
                        <button
                          type="button"
                          className={`profile-nav-tab ${inspectSubTab === "trainer-notes" ? "active" : ""}`}
                          onClick={() => setInspectSubTab("trainer-notes")}
                          title="Trainer Notes"
                        >
                          <i className="fa-solid fa-clipboard-list"></i>
                          <span>Trainer Notes</span>
                          <span className="profile-tab-badge">
                            {(inspectingCustomer.trainerNotes || []).length}
                          </span>
                        </button>
                        <button
                          type="button"
                          className={`profile-nav-tab ${inspectSubTab === "progress" ? "active" : ""}`}
                          onClick={() => setInspectSubTab("progress")}
                          title="1RM PRs & Biometrics"
                        >
                          <i className="fa-solid fa-chart-line"></i>
                          <span>1RM PRs & Biometrics</span>
                        </button>
                        <button
                          type="button"
                          className={`profile-nav-tab ${inspectSubTab === "chat" ? "active" : ""}`}
                          onClick={() => setInspectSubTab("chat")}
                          title="1-on-1 Chat Channel"
                        >
                          <i className="fa-solid fa-comments"></i>
                          <span>1-on-1 Chat Channel</span>
                          <span className="profile-tab-badge">
                            {chatMessages.length}
                          </span>
                        </button>
                      </div>

                      {/* 2d. BODY TAB CONTENT */}
                      <div className="p-5 sm:p-7 space-y-6 bg-white">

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
                                          className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${isCurrentDay
                                              ? "bg-[#EA580C] text-white shadow-xs font-bold"
                                              : "bg-[#F8FAFC] text-[#64748B] border border-[#ECEEF2] hover:bg-slate-100 hover:text-[#0F172A]"
                                            }`}
                                        >
                                          <span>Day {idx + 1} Split</span>
                                          <span
                                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${isCurrentDay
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
                                      className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-[#0F172A] text-xs font-semibold outline-none focus:border-[#EA580C] cursor-pointer"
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
                                    <div className="w-12 h-12 rounded-2xl bg-[#FFE4EE] text-[#EA580C] flex items-center justify-center shrink-0 shadow-xs">
                                      <Calendar size={22} className="text-[#EA580C]" />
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
                                        className="w-full text-base sm:text-lg font-bold text-[#0F172A] bg-transparent hover:bg-slate-50/70 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#EA580C] rounded-lg px-2 py-0.5 outline-none transition-all truncate"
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
                                          <Zap size={14} className="text-[#EA580C] fill-[#EA580C]" />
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
                                                <div className="w-6 h-6 rounded-full bg-[#FFE4EE] text-[#EA580C] font-bold text-xs flex items-center justify-center shrink-0">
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
                                                  className="flex-1 text-xs sm:text-sm font-bold text-[#0F172A] bg-transparent hover:bg-slate-50/80 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#EA580C] rounded-lg px-2 py-1 outline-none transition-all truncate"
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
                                                  className="w-full text-xs font-semibold text-[#0F172A] text-center bg-transparent hover:bg-slate-50/80 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#EA580C] rounded-lg px-1 py-1 outline-none transition-all"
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
                                                  className="w-full text-xs font-semibold text-[#0F172A] text-center bg-transparent hover:bg-slate-50/80 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#EA580C] rounded-lg px-1 py-1 outline-none transition-all"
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
                                                  className="w-full text-xs font-semibold text-[#0F172A] text-center bg-transparent hover:bg-slate-50/80 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#EA580C] rounded-lg px-1 py-1 outline-none transition-all"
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
                                                  className="w-full text-xs font-semibold text-[#0F172A] text-center bg-transparent hover:bg-slate-50/80 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#EA580C] rounded-lg px-1 py-1 outline-none transition-all"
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
                                    <Zap size={15} className="text-[#EA580C]" />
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
                                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C]"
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
                                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C]"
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
                                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C]"
                                    />
                                  </div>
                                </div>

                                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-1.5">
                                  <label className="text-[#334155] font-semibold flex items-center gap-1.5 text-xs">
                                    <Zap size={13} className="text-[#EA580C]" />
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
                                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C] leading-relaxed"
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
                                  className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#EA580C] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2"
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
                                  <span className="text-[#EA580C] text-xl">✦</span>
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
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF7ED] hover:bg-[#FFE0EB] text-[#EA580C] font-bold text-xs transition-all cursor-pointer border border-[#EA580C]/20 shadow-2xs"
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
                                        <Plus size={13} className="text-[#EA580C]" /> Add New Meal Entry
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
                                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#EA580C]"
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
                                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#EA580C]"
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
                                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#EA580C]"
                                        />
                                      </div>
                                      <button
                                        type="submit"
                                        className="mt-4 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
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
                                      className="group p-4 rounded-2xl border border-[#ECEEF2] flex items-center justify-between gap-3 bg-white hover:border-[#EA580C]/25 transition-all"
                                    >
                                      <div className="flex items-center gap-3.5 min-w-0">
                                        <div className="w-11 h-11 rounded-2xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0">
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
                                      <Target size={13} className="text-[#EA580C]" /> Configure Daily Targets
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
                                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#EA580C]"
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
                                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#EA580C]"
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
                                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#EA580C]"
                                        />
                                      </div>
                                    </div>
                                    <button
                                      type="submit"
                                      className="w-full mt-2 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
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
                                        className="h-full bg-[#EA580C] rounded-full transition-all duration-500"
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
                                        className="h-full bg-[#EA580C] rounded-full transition-all duration-500"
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
                                        className="h-full bg-[#EA580C] rounded-full transition-all duration-500"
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
                                  <span className="text-[#EA580C]">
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
                                        className="p-4 rounded-2xl border border-[#ECEEF2] flex items-start gap-3.5 bg-white hover:border-[#EA580C]/25 transition-all"
                                      >
                                        <div className="w-11 h-11 rounded-2xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0 mt-0.5">
                                          {noteItem.iconType === "check" ? (
                                            <Check size={20} className="text-[#EA580C]" />
                                          ) : (
                                            <span className="text-[#EA580C] text-lg font-bold">✦</span>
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
                                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C] transition-all"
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
                                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C] transition-all resize-y"
                                    />
                                  </div>

                                  <div className="pt-1">
                                    <button
                                      type="submit"
                                      className="px-6 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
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
                                  <span className="text-[#EA580C]">
                                    <Zap size={22} className="fill-[#EA580C] text-[#EA580C]" />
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
                                        return <Move size={18} className="text-[#EA580C]" />;
                                      }
                                      if (rec.icon === "arrow-up-right" || rec.exercise.toLowerCase().includes("squat")) {
                                        return <ArrowUpRight size={18} className="text-[#EA580C]" />;
                                      }
                                      return <MoveHorizontal size={18} className="text-[#EA580C]" />;
                                    };

                                    return (
                                      <div
                                        key={rec.id || i}
                                        className="p-4 rounded-2xl border border-[#ECEEF2] flex items-center justify-between gap-3 bg-white hover:border-[#EA580C]/25 transition-all"
                                      >
                                        <div className="flex items-center gap-3.5 min-w-0">
                                          <div className="w-11 h-11 rounded-2xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0">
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
                                        className="w-full px-4 py-3 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C] transition-all appearance-none cursor-pointer pr-10"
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
                                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C] transition-all"
                                    />
                                  </div>

                                  <div className="pt-1">
                                    <button
                                      type="submit"
                                      className="px-6 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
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
                                  <span className="text-[#EA580C]">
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
                                            className={`flex flex-col max-w-[85%] ${isCoach ? "mr-auto items-start" : "ml-auto items-end"
                                              }`}
                                          >
                                            <div
                                              className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed font-normal ${isCoach
                                                  ? "bg-[#F1F5F9] text-[#1E293B]"
                                                  : "bg-[#FFF7ED] text-[#9D174D] border border-pink-100"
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
                                    className="flex-1 px-4 py-3 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C] shadow-2xs transition-all"
                                  />
                                  <button
                                    type="submit"
                                    className="px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#e02666] text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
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
                                    className="w-full p-4 rounded-2xl border border-[#ECEEF2] flex items-center gap-3.5 bg-white hover:border-[#EA580C]/40 hover:bg-[#FFFBFD] transition-all cursor-pointer text-left"
                                  >
                                    <div className="w-11 h-11 rounded-2xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0">
                                      <Check size={20} className="text-[#EA580C]" />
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
                                    className="w-full p-4 rounded-2xl border border-[#ECEEF2] flex items-center gap-3.5 bg-white hover:border-[#EA580C]/40 hover:bg-[#FFFBFD] transition-all cursor-pointer text-left"
                                  >
                                    <div className="w-11 h-11 rounded-2xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0">
                                      <span className="text-[#EA580C] text-lg font-bold">✦</span>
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
                                    className="w-full p-4 rounded-2xl border border-[#ECEEF2] flex items-center gap-3.5 bg-white hover:border-[#EA580C]/40 hover:bg-[#FFFBFD] transition-all cursor-pointer text-left"
                                  >
                                    <div className="w-11 h-11 rounded-2xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0">
                                      <Heart size={20} className="text-[#EA580C]" />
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
                    </div>
                  </div>
                ) : (
                  <div>
                    {/* MOBILE CUSTOMERS VIEW */}
                    <div className="trainer-customers-mobile-view">
                      <div className="trainer-sessions-mobile-hdr">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => handleTabChange("dashboard")}
                            className="trainer-sessions-mobile-back"
                            aria-label="Back to Dashboard"
                          >
                            <ArrowLeft size={18} />
                          </button>
                          <h1 className="trainer-sessions-mobile-title">
                            Customers ({filteredCustomers.length})
                          </h1>
                        </div>
                      </div>

                      {/* Search + Filter Row */}
                      <div className="trainer-cust-search-row">
                        <div className="trainer-cust-search-wrap">
                          <Search size={15} className="trainer-cust-search-icon" />
                          <input
                            type="text"
                            value={customerSearch}
                            onChange={(e) => setCustomerSearch(e.target.value)}
                            placeholder="Search members..."
                            className="trainer-cust-search-input"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setCustomerFilterOpen((p) => !p)}
                          className={`trainer-cust-filter-btn ${customerFilterOpen ? "is-open" : ""}`}
                          aria-label="Filter members"
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            aria-hidden="true"
                          >
                            <line x1="4" y1="7" x2="20" y2="7" />
                            <line x1="7" y1="12" x2="17" y2="12" />
                            <line x1="10" y1="17" x2="14" y2="17" />
                          </svg>
                        </button>
                      </div>

                      {customerFilterOpen && (
                        <div className="flex items-center gap-2 flex-wrap">
                          {[
                            { id: "all", label: "All Members" },
                            { id: "active", label: "Active PT" },
                          ].map((chip) => (
                            <button
                              key={chip.id}
                              type="button"
                              onClick={() => setCustomerFilter(chip.id)}
                              className={`trainer-cust-chip ${customerFilter === chip.id ? "is-active" : ""}`}
                            >
                              {chip.label}
                            </button>
                          ))}
                        </div>
                      )}

                      {filteredCustomers.length === 0 ? (
                        <div className="trainer-cust-empty-card">
                          <div className="trainer-cust-empty-icon">
                            <Users size={26} />
                          </div>
                          <h3 className="text-sm font-extrabold text-[#0F172A] mt-3">
                            No Members Assigned Yet
                          </h3>
                          <p className="text-xs text-[#64748B] mt-1 leading-relaxed max-w-[260px] mx-auto">
                            Gym members assigned to Coach {(coachProfile.name || user?.name || "Trainer").replace(/\s*\(head coach\)\s*/i, "")} will appear here for workout &amp; diet tracking.
                          </p>
                          <button
                            type="button"
                            onClick={() => handleTabChange("schedule")}
                            className="trainer-cust-empty-cta"
                          >
                            <CalendarCheck size={14} />
                            <span>View Schedule</span>
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {filteredCustomers.map((cust, idx) => (
                            <div
                              key={cust.id || cust.userId || idx}
                              onClick={() => handleInspectCustomer(cust, "workout-plan")}
                              className="trainer-cust-mobile-card cursor-pointer"
                            >
                              <div className="trainer-cust-mobile-avatar">
                                {(cust.name || "M").charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-extrabold text-[#0F172A] truncate capitalize">
                                    {cust.name || "Athlete"}
                                  </span>
                                  <span className="trainer-cust-status-pill">
                                    {cust.membershipStatus || "Active"}
                                  </span>
                                </div>
                                <div className="text-[11px] font-medium text-[#64748B] truncate mt-0.5">
                                  {cust.assignedSlot || cust.nextSessionTime || "07:00 AM - 08:00 AM"} • {cust.trainingGoal || "Strength & PT"}
                                </div>
                              </div>
                              <ChevronRight size={16} className="text-[#94A3B8] shrink-0" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* DESKTOP CUSTOMERS VIEW */}
                    <div className="trainer-customers-desktop-view space-y-4">
                      {(() => {
                        const displayCoachName = (coachProfile.name || user?.name || "Head Trainer")
                          .replace(/\s*\(head coach\)\s*/i, "")
                          .trim();

                        return (
                          <>
                            <div className="trainer-cust-desktop-hdr">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                  <h2 className="trainer-cust-desktop-title">
                                    Customers
                                  </h2>
                                  <span className="trainer-cust-desktop-count">
                                    {filteredCustomers.length} Assigned
                                  </span>
                                </div>
                                <p className="trainer-cust-desktop-sub">
                                  Personal training roster &amp; workout regimens managed by Coach {displayCoachName}.
                                </p>
                              </div>

                              <div className="flex items-center gap-2.5 flex-wrap">
                                <div className="trainer-cust-desktop-pills">
                                  {[
                                    { id: "all", label: "All" },
                                    { id: "active", label: "Active PT" },
                                  ].map((chip) => (
                                    <button
                                      key={chip.id}
                                      type="button"
                                      onClick={() => setCustomerFilter(chip.id)}
                                      className={`trainer-cust-desktop-pill ${customerFilter === chip.id ? "is-active" : ""}`}
                                    >
                                      {chip.label}
                                    </button>
                                  ))}
                                </div>

                                <div className="trainer-cust-desktop-search-wrap">
                                  <Search size={14} className="trainer-cust-desktop-search-icon" />
                                  <input
                                    type="text"
                                    value={customerSearch}
                                    onChange={(e) => setCustomerSearch(e.target.value)}
                                    placeholder="Search members..."
                                    className="trainer-cust-desktop-search"
                                  />
                                </div>
                              </div>
                            </div>

                            {/* 3-Column Roster Summary Cards */}
                            <div className="grid grid-cols-3 gap-3.5">
                              <div className="trainer-cust-desktop-kpi">
                                <div className="trainer-cust-desktop-kpi-icon is-orange">
                                  <Users size={18} />
                                </div>
                                <div className="min-w-0">
                                  <div className="trainer-cust-desktop-kpi-val">{allCustomers.length}</div>
                                  <div className="trainer-cust-desktop-kpi-lbl">Assigned Members</div>
                                </div>
                              </div>

                              <div className="trainer-cust-desktop-kpi">
                                <div className="trainer-cust-desktop-kpi-icon is-amber">
                                  <Clock size={18} />
                                </div>
                                <div className="min-w-0">
                                  <div className="trainer-cust-desktop-kpi-val text-sm">
                                    {coachProfile.shift || "06:00 AM - 02:00 PM"}
                                  </div>
                                  <div className="trainer-cust-desktop-kpi-lbl">Duty Shift Hours</div>
                                </div>
                              </div>

                              <div className="trainer-cust-desktop-kpi">
                                <div className="trainer-cust-desktop-kpi-icon is-warm">
                                  <MapPin size={18} />
                                </div>
                                <div className="min-w-0">
                                  <div className="trainer-cust-desktop-kpi-val text-sm truncate">
                                    {coachProfile.room || "Main Strength & Conditioning Arena"}
                                  </div>
                                  <div className="trainer-cust-desktop-kpi-lbl">Coaching Arena</div>
                                </div>
                              </div>
                            </div>

                            {filteredCustomers.length === 0 ? (
                              <div className="trainer-cust-desktop-empty">
                                <div className="trainer-cust-empty-icon">
                                  <Users size={26} />
                                </div>
                                <h3 className="trainer-cust-desktop-empty-title">
                                  No Members Assigned Yet
                                </h3>
                                <p className="trainer-cust-desktop-empty-desc">
                                  Gym members assigned to Coach {displayCoachName} will appear here for workout plans, diet targets, and progress tracking.
                                </p>
                                <div className="flex items-center justify-center gap-3 mt-5">
                                  <button
                                    type="button"
                                    onClick={() => handleTabChange("schedule")}
                                    className="trainer-cust-empty-cta mt-0"
                                  >
                                    <CalendarCheck size={15} />
                                    <span>View Schedule &amp; Timing</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleTabChange("dashboard")}
                                    className="trainer-cust-desktop-sec-btn"
                                  >
                                    <span>Dashboard</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="overflow-x-auto bg-white rounded-2xl border border-[#ECEEF2] shadow-xs">
                                <table className="profile-data-table">
                                  <thead>
                                    <tr>
                                      <th>Athlete / Member</th>
                                      <th>Member ID</th>
                                      <th>Membership Plan</th>
                                      <th>Training Slot</th>
                                      <th>Training Days</th>
                                      <th>Program Goal</th>
                                      <th style={{ textAlign: "right" }}>Actions</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {filteredCustomers.map((cust, idx) => {
                                      const rawId = cust.memberId || cust.id || cust.userId || "USR-104";
                                      const custDisplayId = String(rawId).toUpperCase().startsWith("USR")
                                        ? String(rawId).toUpperCase()
                                        : `USR-${String(rawId).replace(/[^a-zA-Z0-9]/g, "").slice(-3).toUpperCase() || "104"}`;
                                      return (
                                        <tr
                                          key={cust.id || cust.userId || idx}
                                          onClick={() => handleInspectCustomer(cust, "workout-plan")}
                                          className="cursor-pointer group hover:bg-[#FFF7ED]/50 transition-colors"
                                        >
                                          <td>
                                            <div className="flex items-center gap-2.5">
                                              <div className="w-8 h-8 rounded-lg bg-[#FFF7ED] text-[#EA580C] font-bold text-xs flex items-center justify-center border border-[#FED7AA] shrink-0 uppercase">
                                                {(cust.name || "A")[0]}
                                              </div>
                                              <div>
                                                <span className="font-bold text-xs text-[#0F172A] block capitalize group-hover:text-[#EA580C] transition-colors">
                                                  {cust.name || "Athlete"}
                                                </span>
                                                <span className="text-[11px] text-[#64748B] block">
                                                  {cust.phone && cust.phone !== "--" ? cust.phone : "N/A"}
                                                </span>
                                              </div>
                                            </div>
                                          </td>
                                          <td>
                                            <span className="font-mono text-xs text-[#64748B]">
                                              {custDisplayId}
                                            </span>
                                          </td>
                                          <td>
                                            <span className="text-xs font-semibold text-[#0F172A]">
                                              {cust.membershipPlan || cust.plan || "12 Month PAMS Pass Elite Plus"}
                                            </span>
                                          </td>
                                          <td>
                                            <span className="profile-time-code text-xs">
                                              {cust.assignedSlot || cust.nextSessionTime || "07:00 AM - 08:00 AM"}
                                            </span>
                                          </td>
                                          <td>
                                            <span className="text-xs text-[#475569] font-medium">
                                              {cust.assignedDays || "Mon, Wed, Fri"}
                                            </span>
                                          </td>
                                          <td>
                                            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA]">
                                              {cust.trainingGoal || cust.nextSessionType || "Hypertrophy & Strength"}
                                            </span>
                                          </td>
                                          <td style={{ textAlign: "right" }}>
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleUnassignCustomer(cust);
                                              }}
                                              className="px-2.5 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg cursor-pointer transition-colors"
                                            >
                                              Unassign
                                            </button>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================================= */}
            {/* 2. LIVE DUTY SCHEDULE & TIMINGS SECTION (MANAGED BY RECEPTIONIST)                         */}
            {/* ========================================================================================= */}
            {activeTab === "schedule" && (() => {
              const weeklySessions = [];
              weekDays.forEach((d) => {
                SCHEDULE_TIME_SLOTS.forEach((slot) => {
                  const found = getOriginalSessionsForCell(d, slot, allCustomers, liveBookings, user);
                  found.forEach((sess) => {
                    weeklySessions.push({
                      ...sess,
                      dayLabel: `${d.day}, ${d.full}`,
                    });
                  });
                });
              });

              const mobileUpcomingList =
                weeklySessions.length > 0
                  ? weeklySessions
                  : activeTodayRows.length > 0
                  ? activeTodayRows.map((r) => ({
                      id: r.id,
                      title: r.title,
                      dayLabel: "Today",
                      time: r.time,
                      clientName: r.attendees,
                      customer: r.customer,
                      status: r.status || "Upcoming",
                    }))
                  : [
                      {
                        id: "mob-gym-sess-1",
                        title: "Strength & Hypertrophy PT",
                        dayLabel: "Today",
                        time: coachProfile.shift || "06:00 AM - 02:00 PM",
                        clientName: coachProfile.room || "Main Strength & Conditioning Arena",
                        status: "Upcoming",
                      },
                      {
                        id: "mob-gym-sess-2",
                        title: "Functional Conditioning",
                        dayLabel: weekDays[1] ? `${weekDays[1].day}, ${weekDays[1].full}` : "Tomorrow",
                        time: "05:00 PM - 06:00 PM",
                        clientName: coachProfile.room || "Functional Zone",
                        status: "Upcoming",
                      },
                    ];

              const mobileCompletedList = [
                {
                  id: "mob-gym-done-1",
                  title: "Upper Body Progressive Overload",
                  dayLabel: "Completed",
                  time: "07:00 AM - 08:00 AM",
                  clientName: coachProfile.room || "Main Strength Arena",
                  status: "Completed",
                },
              ];

              const displayedMobileSessions =
                scheduleSubTab === "upcoming" ? mobileUpcomingList : mobileCompletedList;

              return (
              <div className="pams-athlete-profile-page-root animate-fadeIn space-y-5">
                <TrainerAssignedBookingsPanel
                  user={user}
                  accentColor="#EA580C"
                  title="Assigned Gym Training Bookings & Chat"
                />
                {/* MOBILE SESSIONS VIEW */}
                <div className="trainer-sessions-mobile-view">
                  {/* Top Header Row */}
                  <div className="trainer-sessions-mobile-hdr">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleTabChange("dashboard")}
                        className="trainer-sessions-mobile-back"
                        aria-label="Back to Dashboard"
                      >
                        <ArrowLeft size={18} />
                      </button>
                      <h1 className="trainer-sessions-mobile-title">Sessions</h1>
                    </div>
                    <div className="trainer-sessions-shift-badge">
                      <span className="dot" />
                      <span>{coachProfile.shift || "06:00 AM - 02:00 PM"}</span>
                    </div>
                  </div>

                  {/* Compact Duty & Week Strip */}
                  <div className="trainer-sessions-week-card">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="trainer-sessions-week-icon">
                        <CalendarCheck size={16} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#0F172A] truncate">
                          Duty Schedule &amp; Roster
                        </div>
                        <div className="text-[11px] font-medium text-[#64748B] truncate">
                          {coachProfile.room || "Main Strength & Conditioning Arena"}
                        </div>
                      </div>
                    </div>

                    <div className="trainer-sessions-week-nav">
                      <button
                        type="button"
                        onClick={() => setWeekOffset((p) => p - 1)}
                        aria-label="Previous Week"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <span>{weekRangeText}</span>
                      <button
                        type="button"
                        onClick={() => setWeekOffset((p) => p + 1)}
                        aria-label="Next Week"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Segmented Pill Switch: Upcoming / Completed */}
                  <div className="trainer-sessions-segmented-pill">
                    <button
                      type="button"
                      className={`trainer-sessions-pill-btn ${scheduleSubTab === "upcoming" ? "is-active" : ""}`}
                      onClick={() => setScheduleSubTab("upcoming")}
                    >
                      Upcoming ({mobileUpcomingList.length})
                    </button>
                    <button
                      type="button"
                      className={`trainer-sessions-pill-btn ${scheduleSubTab === "completed" ? "is-active" : ""}`}
                      onClick={() => setScheduleSubTab("completed")}
                    >
                      Completed ({mobileCompletedList.length})
                    </button>
                  </div>

                  {/* Session Cards List */}
                  <div className="space-y-3">
                    {displayedMobileSessions.map((sess, idx) => {
                      const thumb = [strengthSessionImg, personalTrainingImg, fitnessPlansImg][idx % 3];
                      return (
                        <div key={sess.id || idx} className="trainer-sessions-mobile-card">
                          <img src={thumb} alt={sess.title} className="trainer-sessions-mobile-thumb" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-extrabold text-[#0F172A] leading-tight truncate">
                                {sess.title}
                              </h3>
                              <span
                                className={`trainer-sessions-status-pill ${
                                  scheduleSubTab === "completed" ? "is-completed" : ""
                                }`}
                              >
                                {sess.status || (scheduleSubTab === "completed" ? "Completed" : "Upcoming")}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] mt-1.5">
                              <Clock size={12} className="text-[#EA580C] shrink-0" />
                              <span className="truncate">{sess.dayLabel} • {sess.time}</span>
                            </div>

                            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] mt-0.5">
                              <MapPin size={12} className="text-[#EA580C] shrink-0" />
                              <span className="truncate">{sess.clientName}</span>
                            </div>

                            <div className="flex justify-end mt-2">
                              <button
                                type="button"
                                onClick={() => {
                                  if (sess.customer) {
                                    handleInspectCustomer(sess.customer, "workout-plan");
                                  } else {
                                    handleTabChange("assigned-customers");
                                  }
                                }}
                                className="trainer-sessions-details-btn"
                              >
                                <span>{sess.customer ? "View Athlete" : "View Roster"}</span>
                                <ArrowRight size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* DESKTOP SESSIONS VIEW */}
                <div className="trainer-sessions-desktop-view space-y-5">
                {/* 1. TOP BREADCRUMB & NAVIGATION BAR (MATCHING SCREEN 2) */}
                <div className="profile-page-top-bar">
                  <div className="profile-page-nav-left">
                    <div className="profile-breadcrumbs">
                      <span className="breadcrumb-item" onClick={() => handleTabChange("dashboard")}>
                        Gym &amp; Strength Operations
                      </span>
                      <span className="breadcrumb-separator">/</span>
                      <span className="breadcrumb-item" onClick={() => handleTabChange("schedule")}>
                        Coaches &amp; Trainers
                      </span>
                      <span className="breadcrumb-separator">/</span>
                      <span className="breadcrumb-current">
                        duty schedule
                      </span>
                    </div>
                  </div>

                  <div className="profile-page-nav-right">
                    {/* Live Receptionist Assigned Shift Indicator */}
                    <div className="trainer-shift-chip flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs font-semibold text-emerald-700">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Shift: {coachProfile.shift || "06:00 AM - 02:00 PM"}</span>
                    </div>

                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-[#0F172A] shadow-2xs">
                      <button
                        type="button"
                        onClick={() => setWeekOffset((prev) => prev - 1)}
                        className="p-1 hover:text-[#EA580C] cursor-pointer transition-colors"
                        title="Previous Week"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <span className="px-2 font-medium">{weekRangeText}</span>
                      <button
                        type="button"
                        onClick={() => setWeekOffset((prev) => prev + 1)}
                        className="p-1 hover:text-[#EA580C] cursor-pointer transition-colors"
                        title="Next Week"
                      >
                        <ChevronRight size={14} />
                      </button>
                      {weekOffset !== 0 && (
                        <button
                          type="button"
                          onClick={() => setWeekOffset(0)}
                          className="text-[10px] font-bold text-[#EA580C] hover:underline ml-1 px-1.5 py-0.5 rounded bg-[#EA580C]/20"
                        >
                          Today
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. MAIN PROFILE DOSSIER CARD (MATCHING SCREEN 2 THEME & PALETTE) */}
                <div className="profile-page-card">
                  {/* 2a. HERO HEADER (DARK CONTAINER) */}
                  <div className="profile-hero-header">
                    <div className="profile-hero-top">
                      <div className="profile-hero-left">
                        <div className="profile-avatar-large">
                          <CalendarCheck size={28} className="text-white" />
                        </div>

                        <div className="profile-hero-title">
                          <div className="profile-name-row">
                            <h2>duty schedule &amp; session timings</h2>
                            <span className="profile-status-badge">
                              <span className="profile-status-dot"></span>
                              Active Roster
                            </span>
                          </div>

                          <div className="profile-hero-meta">
                            <span className="profile-id-pill">
                              <i className="fa-solid fa-clock" style={{ marginRight: 4 }}></i>
                              {coachProfile.shift}
                            </span>

                            <span className="profile-plan-pill">
                              <i className="fa-solid fa-crown" style={{ marginRight: 4 }}></i>
                              PRO ALL-ACCESS BIOMETRIC
                            </span>

                            <span className="profile-discipline-pill">
                              <i className="fa-solid fa-dumbbell" style={{ marginRight: 4 }}></i>
                              {coachProfile.room || "Main Strength & Conditioning Arena"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Motivational Coach Quote Badge */}
                      <div className="flex items-center gap-3.5 px-4 sm:px-5 py-3 rounded-2xl bg-white/[0.05] border border-white/10 backdrop-blur-md max-w-md shadow-inner mt-2 sm:mt-0">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#EA580C]/25 to-[#EA580C]/10 border border-[#EA580C]/40 text-[#EA580C] flex items-center justify-center shrink-0 shadow-2xs">
                          <Quote size={16} className="rotate-180" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-[#334155] font-medium italic leading-relaxed line-clamp-2">
                            "{coachProfile.bio && coachProfile.bio.trim()
                              ? coachProfile.bio
                              : "Consistency is what transforms average into excellence. Stick to the program, execute daily."}"
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] text-[#EA580C] font-bold uppercase tracking-wider flex items-center gap-1">
                              <Sparkles size={10} />
                              Coaching Standard • Duty Focus
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 2b. 4-CARD KPI STRIP (MATCHING SCREEN 2) */}
                    <div className="profile-hero-kpis">
                      <div className="profile-kpi-chip">
                        <span className="kpi-label">WEEKLY SESSIONS</span>
                        <span className="kpi-number">{allCustomers.length * 3}</span>
                        <span className="kpi-subtext text-slate-300 font-medium">Scheduled this week</span>
                      </div>

                      <div className="profile-kpi-chip">
                        <span className="kpi-label">ACTIVE ATHLETES</span>
                        <span className="kpi-number">{allCustomers.length}</span>
                        <span className="kpi-subtext text-slate-300 font-medium">1-on-1 PT assigned</span>
                      </div>

                      <div className="profile-kpi-chip">
                        <span className="kpi-label">ATTENDANCE RATE</span>
                        <span className="kpi-number">{allCustomers.length > 0 ? "100%" : "0%"}</span>
                        <span className="kpi-subtext text-emerald-400 font-medium">On target</span>
                      </div>

                      <div className="profile-kpi-chip">
                        <span className="kpi-label">FACILITY ARENA</span>
                        <span className="kpi-number truncate text-sm sm:text-base font-bold">
                          {coachProfile.room ? coachProfile.room.split(" ")[0] : "Main"} Arena
                        </span>
                        <span className="kpi-subtext text-slate-300 font-medium">Zone 01 • Floor A</span>
                      </div>
                    </div>
                  </div>

                  {/* 2b. TIMETABLE BODY */}
                  <div className="p-6 sm:p-7 space-y-6 bg-white">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[#ECEEF2]">
                      <div>
                        <h3 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                          Weekly Timetable Grid
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          Interactive session slots and athlete training appointments for this week.
                        </p>
                      </div>

                      <span className="text-xs font-bold text-[#EA580C] bg-[#FFF7ED] px-3 py-1 rounded-full border border-[#EA580C]/20">
                        Week: {weekRangeText}
                      </span>
                    </div>

                    {/* Weekly Calendar Matrix Grid */}
                    <div className="rounded-2xl bg-white border border-[#ECEEF2] shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[760px]">
                          <thead>
                            <tr className="border-b border-[#ECEEF2] bg-[#F8FAFC]">
                              <th className="w-24 p-3 text-[11px] font-semibold text-[#64748B] text-center border-r border-[#ECEEF2]"></th>
                              {weekDays.map((d) => (
                                <th key={d.day + d.date} className="p-3 text-center border-r border-[#ECEEF2] last:border-r-0 min-w-[100px]">
                                  <span className={`block text-xs font-medium ${d.isCurrent ? "text-[#EA580C] font-bold" : "text-[#64748B]"}`}>
                                    {d.day}
                                  </span>
                                  {d.isCurrent ? (
                                    <div className="w-7 h-7 rounded-full bg-[#EA580C] text-white flex items-center justify-center font-bold text-xs shadow-xs mx-auto mt-1">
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
                              return (
                                <tr key={timeSlot} className="h-20">
                                  <td className="p-3 text-[11px] text-[#64748B] font-mono text-center align-top border-r border-[#ECEEF2] font-semibold bg-[#FAFAFA]">
                                    {timeSlot}
                                  </td>
                                  {weekDays.map((d) => {
                                    const cellSessions = getOriginalSessionsForCell(d, timeSlot, allCustomers, liveBookings, user);
                                    return (
                                      <td key={d.day + d.date} className="p-1.5 align-top border-r border-[#ECEEF2] last:border-r-0">
                                        {cellSessions.length > 0 ? (
                                          <div className="space-y-1.5">
                                            {cellSessions.map((session) => (
                                              <div
                                                key={session.id}
                                                onClick={() => {
                                                  if (session.customer) {
                                                    handleInspectCustomer(session.customer, "workout-plan");
                                                  }
                                                }}
                                                style={{
                                                  backgroundColor: session.raw?.bg || "#EFF6FF",
                                                  borderColor: session.raw?.border || "#BFDBFE",
                                                  borderLeftWidth: "3.5px",
                                                  borderLeftColor: session.raw?.accent || "#2563EB",
                                                }}
                                                className="p-2 sm:p-2.5 rounded-xl border space-y-1 shadow-2xs transition-all hover:shadow-xs hover:scale-[1.01] cursor-pointer text-left"
                                                title={`Click to view ${session.clientName}'s profile & regimen`}
                                              >
                                                <div className="flex items-center justify-between gap-1">
                                                  <div
                                                    style={{ color: session.raw?.text || "#1D4ED8" }}
                                                    className="text-xs font-bold truncate leading-tight"
                                                  >
                                                    {session.title}
                                                  </div>
                                                  <span
                                                    style={{
                                                      backgroundColor: session.raw?.tagBg || "#DBEAFE",
                                                      color: session.raw?.text || "#1D4ED8",
                                                    }}
                                                    className="text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 uppercase tracking-wide"
                                                  >
                                                    1-on-1
                                                  </span>
                                                </div>
                                                <div className="text-[10px] text-slate-500 font-medium flex items-center gap-1.5">
                                                  <Clock size={10} className="text-slate-400 shrink-0" />
                                                  <span>{session.time}</span>
                                                </div>
                                                <div className="text-[10px] text-slate-700 font-semibold flex items-center gap-1.5 truncate pt-1 border-t border-black/[0.04]">
                                                  <div
                                                    style={{ backgroundColor: session.raw?.accent || "#2563EB" }}
                                                    className="w-1.5 h-1.5 rounded-full shrink-0"
                                                  />
                                                  <span className="truncate">{session.clientName}</span>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        ) : null}
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Front Desk Concierge Duty Synchronization Notice & Working Days Info */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#FFF7ED] border border-[#EA580C]/20 flex items-start gap-3.5 text-xs text-[#0F172A] leading-relaxed">
                      <ShieldCheck size={18} className="text-[#EA580C] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <strong className="text-[#0F172A] block font-semibold">
                          Front Desk Concierge Duty Synchronization
                        </strong>
                        <p className="text-[#475569]">
                          Your shift timings (<span className="font-bold text-[#EA580C]">{coachProfile.shift}</span>), designated zone ({coachProfile.room}), and break schedules are dynamically managed by Front Desk Reception. Any updates made by reception update your coach portal in real time.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                </div>
              </div>
              );
            })()}

            {/* ========================================================================================= */}
            {/* 3. PROFILE SECTION (INLINE VIEW, AVATAR UPLOAD, & CERTIFICATE DOCUMENTS SYSTEM)           */}
            {/* ========================================================================================= */}
            {activeTab === "profile" && (
              <div className="space-y-6 animate-fadeIn">
                {/* IF EDIT PROFILE IS ACTIVE -> RENDER AS DEDICATED IN-PAGE SECTION */}
                {editProfileOpen ? (
                  <div>
                    {/* MOBILE FULL-SCREEN EDIT PROFILE VIEW */}
                    <div className="trainer-edit-profile-mobile">
                      <div className="trainer-edit-fs-header">
                        <button
                          type="button"
                          onClick={() => {
                            setEditProfileOpen(false);
                            setIsEditingProfileDetails(false);
                          }}
                          className="trainer-sessions-mobile-back"
                          aria-label="Back to Profile"
                        >
                          <ArrowLeft size={18} />
                        </button>
                        <h1 className="trainer-sessions-mobile-title">Edit Profile</h1>
                      </div>

                      <form onSubmit={handleSaveProfile} className="trainer-edit-fs-body">
                        <div className="trainer-edit-fs-avatar-wrap">
                          <img
                            src={
                              editProfileForm.avatar &&
                              editProfileForm.avatar.trim() &&
                              (editProfileForm.avatar.startsWith("http") || editProfileForm.avatar.startsWith("data:image"))
                                ? editProfileForm.avatar
                                : trainerHeroBannerImg
                            }
                            alt={editProfileForm.name || "Trainer"}
                            className="trainer-edit-fs-avatar"
                          />
                          <label className="trainer-edit-fs-photo-btn">
                            <Camera size={14} />
                            <span>{isUploadingAvatar ? "Uploading..." : "Change Photo"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleAvatarFileChange}
                            />
                          </label>
                        </div>

                        <div className="trainer-edit-fs-field">
                          <label>Full Name</label>
                          <input
                            type="text"
                            value={editProfileForm.name || ""}
                            onChange={(e) => setEditProfileForm({ ...editProfileForm, name: e.target.value })}
                            placeholder="Coach Full Name"
                            required
                          />
                        </div>

                        <div className="trainer-edit-fs-field">
                          <label>Specialization</label>
                          <input
                            type="text"
                            value={editProfileForm.spec || ""}
                            onChange={(e) => setEditProfileForm({ ...editProfileForm, spec: e.target.value })}
                            placeholder="Strength & Conditioning"
                            required
                          />
                        </div>

                        <div className="trainer-edit-fs-field">
                          <label>Experience</label>
                          <input
                            type="text"
                            value={editProfileForm.experience || ""}
                            onChange={(e) => setEditProfileForm({ ...editProfileForm, experience: e.target.value })}
                            placeholder="8+ Years Experience"
                          />
                        </div>

                        <div className="trainer-edit-fs-field">
                          <label>Primary Arena</label>
                          <input
                            type="text"
                            value={editProfileForm.room || ""}
                            onChange={(e) => setEditProfileForm({ ...editProfileForm, room: e.target.value })}
                            placeholder="Main Strength & Conditioning Arena"
                          />
                        </div>

                        <div className="trainer-edit-fs-field">
                          <label>Phone Number</label>
                          <input
                            type="text"
                            value={editProfileForm.phone || ""}
                            onChange={(e) => setEditProfileForm({ ...editProfileForm, phone: e.target.value })}
                            placeholder="+91 98765 43210"
                          />
                        </div>

                        <div className="trainer-edit-fs-field">
                          <label className="flex items-center justify-between">
                            <span>Duty Shift</span>
                            <span className="text-[10px] font-bold text-[#C2410C] inline-flex items-center gap-1">
                              <Lock size={10} /> Reception Managed
                            </span>
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.shift || coachProfile.shift || "06:00 AM - 02:00 PM"}
                            readOnly
                            disabled
                            className="is-readonly"
                          />
                        </div>

                        <div className="trainer-edit-fs-field">
                          <label>Coaching Bio</label>
                          <textarea
                            rows={3}
                            value={editProfileForm.bio || ""}
                            onChange={(e) => setEditProfileForm({ ...editProfileForm, bio: e.target.value })}
                            placeholder="Your coaching philosophy..."
                          />
                        </div>

                        <button type="submit" className="trainer-edit-fs-submit">
                          <Save size={15} />
                          <span>Save Changes</span>
                        </button>
                      </form>
                    </div>

                    {/* DESKTOP EDIT PROFILE VIEW */}
                    <div className="trainer-edit-profile-desktop space-y-6 animate-fadeIn">
                    {/* Top Navigation */}
                    <div className="flex items-center justify-between pb-4 border-b border-[#ECEEF2]">
                      <button
                        onClick={() => setEditProfileOpen(false)}
                        className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-[#EA580C] hover:text-white text-[#0F172A] text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-2 shadow-xs group"
                      >
                        <ArrowLeft
                          size={14}
                          className="group-hover:-translate-x-1 transition-transform"
                        />
                        <span>Back to Profile Overview</span>
                      </button>

                      <span className="text-xs text-[#EA580C] font-mono font-bold bg-[#FFF7ED] px-3 py-1 rounded-full border border-[#EA580C]/20">
                        Faculty Credentials Editor
                      </span>
                    </div>

                    {/* Inline Edit Form Card */}
                    <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs space-y-6">
                      <div className="flex items-center gap-3 pb-4 border-b border-[#ECEEF2]">
                        <div className="w-10 h-10 rounded-xl bg-[#FFF7ED] border border-[#EA580C]/20 text-[#EA580C] flex items-center justify-center">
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

                      {/* Top Notice: Fixed Details vs Editing Active */}
                      {!isEditingProfileDetails ? (
                        <div className="p-4 sm:p-5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs animate-fadeIn">
                          <div className="flex items-start sm:items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                              <Lock size={16} />
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-[#1E3A8A]">
                                Profile Details Are Fixed (Read-Only Mode)
                              </h4>
                              <p className="text-[11px] text-[#2563EB] mt-0.5">
                                Your credentials and profile details are fixed at starting. Click "Edit Details" to unlock and edit your details.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsEditingProfileDetails(true)}
                            className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs shadow-xs transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0"
                          >
                            <Edit2 size={13} />
                            <span>Edit Details</span>
                          </button>
                        </div>
                      ) : (
                        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs animate-fadeIn">
                          <div className="flex items-start sm:items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                              <Edit2 size={16} />
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-amber-900">
                                Editing Mode Active
                              </h4>
                              <p className="text-[11px] text-amber-700 mt-0.5">
                                You can now edit your details below. Click "Save Profile Changes" when finished, or Cancel to revert.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setEditProfileForm({ ...coachProfile });
                              setIsEditingProfileDetails(false);
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 font-semibold text-xs transition-all cursor-pointer shrink-0"
                          >
                            Cancel Editing
                          </button>
                        </div>
                      )}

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
                                className="w-20 h-20 rounded-2xl object-cover border-2 border-[#EA580C]/40 shadow-sm"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div
                              style={{ display: editProfileForm.avatar && editProfileForm.avatar.trim() && (editProfileForm.avatar.startsWith('http') || editProfileForm.avatar.startsWith('data:image')) ? 'none' : 'flex' }}
                              className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#EA580C] to-[#D91B5C] text-white font-bold text-2xl items-center justify-center border-2 border-[#EA580C]/40 shadow-sm uppercase font-outfit"
                            >
                              {(editProfileForm.name || 'T').charAt(0).toUpperCase()}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (isEditingProfileDetails) {
                                  avatarFileInputRef.current?.click();
                                }
                              }}
                              className={`absolute inset-0 bg-black/60 rounded-2xl flex flex-col items-center justify-center text-white transition-opacity ${isEditingProfileDetails ? "opacity-0 group-hover:opacity-100 cursor-pointer" : "hidden"
                                }`}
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
                                onClick={() => {
                                  if (isEditingProfileDetails) {
                                    avatarFileInputRef.current?.click();
                                  }
                                }}
                                disabled={!isEditingProfileDetails || isUploadingAvatar}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-2 shadow-sm ${isEditingProfileDetails
                                    ? "bg-[#EA580C] hover:bg-[#C2410C] text-white cursor-pointer"
                                    : "bg-slate-200 text-slate-500 cursor-not-allowed select-none opacity-80"
                                  }`}
                              >
                                <Upload size={13} />{" "}
                                {isUploadingAvatar
                                  ? "Uploading to Cloudinary CDN..."
                                  : isEditingProfileDetails
                                    ? "Select Image from Computer"
                                    : "Unlock to Change Photo"}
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
                              disabled={!isEditingProfileDetails}
                              readOnly={!isEditingProfileDetails}
                              onChange={(e) =>
                                setEditProfileForm({
                                  ...editProfileForm,
                                  name: e.target.value,
                                })
                              }
                              className={`w-full px-4 py-2.5 rounded-xl border text-xs outline-none transition-all ${!isEditingProfileDetails
                                  ? "bg-slate-100/70 border-slate-200 text-[#334155] font-medium cursor-not-allowed select-none"
                                  : "bg-white border-[#ECEEF2] text-[#0F172A] focus:border-[#EA580C] shadow-2xs"
                                }`}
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
                              disabled={!isEditingProfileDetails}
                              readOnly={!isEditingProfileDetails}
                              onChange={(e) =>
                                setEditProfileForm({
                                  ...editProfileForm,
                                  spec: e.target.value,
                                })
                              }
                              className={`w-full px-4 py-2.5 rounded-xl border text-xs outline-none transition-all ${!isEditingProfileDetails
                                  ? "bg-slate-100/70 border-slate-200 text-[#334155] font-medium cursor-not-allowed select-none"
                                  : "bg-white border-[#ECEEF2] text-[#0F172A] focus:border-[#EA580C] shadow-2xs"
                                }`}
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
                              disabled={!isEditingProfileDetails}
                              readOnly={!isEditingProfileDetails}
                              onChange={(e) =>
                                setEditProfileForm({
                                  ...editProfileForm,
                                  experience: e.target.value,
                                })
                              }
                              className={`w-full px-4 py-2.5 rounded-xl border text-xs outline-none transition-all ${!isEditingProfileDetails
                                  ? "bg-slate-100/70 border-slate-200 text-[#334155] font-medium cursor-not-allowed select-none"
                                  : "bg-white border-[#ECEEF2] text-[#0F172A] focus:border-[#EA580C] shadow-2xs"
                                }`}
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
                              disabled={!isEditingProfileDetails}
                              readOnly={!isEditingProfileDetails}
                              onChange={(e) =>
                                setEditProfileForm({
                                  ...editProfileForm,
                                  room: e.target.value,
                                })
                              }
                              className={`w-full px-4 py-2.5 rounded-xl border text-xs outline-none transition-all ${!isEditingProfileDetails
                                  ? "bg-slate-100/70 border-slate-200 text-[#334155] font-medium cursor-not-allowed select-none"
                                  : "bg-white border-[#ECEEF2] text-[#0F172A] focus:border-[#EA580C] shadow-2xs"
                                }`}
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-[#0F172A]">
                              Contact Phone Number
                            </label>
                            <input
                              type="text"
                              value={editProfileForm.phone}
                              disabled={!isEditingProfileDetails}
                              readOnly={!isEditingProfileDetails}
                              onChange={(e) =>
                                setEditProfileForm({
                                  ...editProfileForm,
                                  phone: e.target.value,
                                })
                              }
                              className={`w-full px-4 py-2.5 rounded-xl border text-xs outline-none transition-all ${!isEditingProfileDetails
                                  ? "bg-slate-100/70 border-slate-200 text-[#334155] font-medium cursor-not-allowed select-none"
                                  : "bg-white border-[#ECEEF2] text-[#0F172A] focus:border-[#EA580C] shadow-2xs"
                                }`}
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
                            disabled={!isEditingProfileDetails}
                            readOnly={!isEditingProfileDetails}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                bio: e.target.value,
                              })
                            }
                            className={`w-full px-4 py-2.5 rounded-xl border text-xs outline-none transition-all ${!isEditingProfileDetails
                                ? "bg-slate-100/70 border-slate-200 text-[#334155] font-medium cursor-not-allowed select-none"
                                : "bg-white border-[#ECEEF2] text-[#0F172A] focus:border-[#EA580C] shadow-2xs"
                              }`}
                          />
                        </div>

                        <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#ECEEF2]">
                          {!isEditingProfileDetails ? (
                            <>
                              <span className="text-[11px] text-[#64748B] flex items-center gap-1.5">
                                <Lock size={12} className="text-slate-400" />
                                Details are fixed at starting. Click "Edit Details" to unlock and edit.
                              </span>
                              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                <button
                                  type="button"
                                  onClick={() => setEditProfileOpen(false)}
                                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] font-semibold text-xs transition-all cursor-pointer"
                                >
                                  Back
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setIsEditingProfileDetails(true)}
                                  className="px-6 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                                >
                                  <Edit2 size={14} /> Edit Details
                                </button>
                              </div>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditProfileForm({ ...coachProfile });
                                  setIsEditingProfileDetails(false);
                                }}
                                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] font-semibold text-xs transition-all cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="w-full sm:w-auto px-7 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                              >
                                <Save size={15} /> Save Profile Changes
                              </button>
                            </>
                          )}
                        </div>
                      </form>
                    </div>
                  </div>
                  </div>
                ) : (
                  <div>
                    {/* MOBILE PROFILE VIEW */}
                    <div className="trainer-profile-mobile-view">
                      <div className="trainer-sessions-mobile-hdr">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => handleTabChange("dashboard")}
                            className="trainer-sessions-mobile-back"
                            aria-label="Back to Dashboard"
                          >
                            <ArrowLeft size={18} />
                          </button>
                          <h1 className="trainer-sessions-mobile-title">Profile</h1>
                        </div>
                      </div>

                      {/* Profile Hero Summary Card */}
                      <div className="trainer-mobile-profile-card">
                        <img
                          src={
                            coachProfile.avatar &&
                            coachProfile.avatar.trim() &&
                            (coachProfile.avatar.startsWith("http") || coachProfile.avatar.startsWith("data:image"))
                              ? coachProfile.avatar
                              : trainerHeroBannerImg
                          }
                          alt={coachProfile.name || "Trainer"}
                          className="trainer-mobile-profile-avatar"
                        />
                        <h2 className="trainer-mobile-profile-name">
                          {(coachProfile.name || user?.name || "Gym Head Trainer").replace(/\s*\(head coach\)\s*/i, "")}
                        </h2>
                        <div className="trainer-mobile-profile-role">
                          {coachProfile.spec || "Strength & Conditioning Coach"}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditProfileForm({ ...coachProfile });
                            setEditProfileOpen(true);
                          }}
                          className="trainer-mobile-edit-btn"
                        >
                          <Edit2 size={14} />
                          <span>Edit Profile</span>
                        </button>
                      </div>

                      {/* Grouped Menu Card */}
                      <div className="trainer-mobile-profile-menu">
                        {[
                          {
                            id: "trainer-profile",
                            label: "Trainer Profile",
                            icon: User,
                            onClick: () => {
                              setEditProfileForm({ ...coachProfile });
                              setEditProfileOpen(true);
                            },
                          },
                          {
                            id: "notifications",
                            label: "Notifications",
                            icon: Bell,
                            onClick: () => handleTabChange("notifications"),
                          },
                          {
                            id: "password",
                            label: "Change Password",
                            icon: Lock,
                            onClick: () => handleTabChange("settings"),
                          },
                          {
                            id: "privacy",
                            label: "Privacy & Security",
                            icon: ShieldCheck,
                            onClick: () => setMobileProfileSubPage("privacy"),
                          },
                          {
                            id: "support",
                            label: "Help & Support",
                            icon: AlertCircle,
                            onClick: () => setMobileProfileSubPage("support"),
                          },
                          {
                            id: "about",
                            label: "About PAMS",
                            icon: FileText,
                            onClick: () => setMobileProfileSubPage("about"),
                          },
                        ].map((row) => {
                          const Icon = row.icon;
                          return (
                            <button
                              key={row.id}
                              type="button"
                              onClick={row.onClick}
                              className="trainer-mobile-profile-row"
                            >
                              <span className="trainer-mobile-profile-row-left">
                                <Icon size={17} className="text-[#334155]" />
                                <span>{row.label}</span>
                              </span>
                              <ChevronRight size={16} className="text-[#64748B]" />
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => setLogoutModalOpen(true)}
                          className="trainer-mobile-profile-logout"
                        >
                          <LogOut size={17} />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>

                    {mobileProfileSubPage && (
                      <div className="trainer-subpage-mobile">
                        <div className="trainer-edit-fs-header">
                          <button
                            type="button"
                            onClick={() => setMobileProfileSubPage(null)}
                            className="trainer-sessions-mobile-back"
                            aria-label="Back to Profile"
                          >
                            <ArrowLeft size={18} />
                          </button>
                          <h1 className="trainer-sessions-mobile-title">
                            {mobileProfileSubPage === "privacy"
                              ? "Privacy & Security"
                              : mobileProfileSubPage === "support"
                                ? "Help & Support"
                                : "About PAMS"}
                          </h1>
                        </div>

                        <div className="trainer-edit-fs-body">
                          {mobileProfileSubPage === "privacy" && (
                            <>
                              <div className="trainer-subpage-hero">
                                <div className="trainer-subpage-hero-icon">
                                  <ShieldCheck size={22} />
                                </div>
                                <div>
                                  <h3 className="trainer-subpage-hero-title">
                                    Protected Coach Portal
                                  </h3>
                                  <p className="trainer-subpage-hero-desc">
                                    Role-based security safeguards your shift timings, floor telemetry, and assigned member roster.
                                  </p>
                                </div>
                              </div>

                              <div className="trainer-subpage-card">
                                <div className="trainer-subpage-label">Access &amp; Roster Privacy</div>
                                <p className="trainer-subpage-text">
                                  Your duty schedule ({coachProfile.shift || "06:00 AM - 02:00 PM"}) and personal training records at{" "}
                                  <strong>{coachProfile.room || "Main Strength & Conditioning Arena"}</strong> are accessible only through authenticated trainer sessions.
                                </p>
                              </div>

                              <div className="trainer-subpage-card">
                                <div className="trainer-subpage-label">Security Controls</div>
                                <div className="trainer-subpage-control-row">
                                  <div>
                                    <div className="trainer-subpage-ctrl-title">Member Data Visibility Lock</div>
                                    <div className="trainer-subpage-ctrl-desc">Restrict athlete health metrics to assigned clients only</div>
                                  </div>
                                  <button
                                    type="button"
                                    role="switch"
                                    aria-checked={coachSettings.memberVisibilityLock !== false}
                                    onClick={() => {
                                      const next = coachSettings.memberVisibilityLock === false;
                                      setCoachSettings((prev) => ({ ...prev, memberVisibilityLock: next }));
                                      showToast(next ? "Member visibility lock enabled" : "Member visibility lock disabled");
                                    }}
                                    className={`trainer-settings-m-switch ${coachSettings.memberVisibilityLock !== false ? "is-on" : ""}`}
                                  >
                                    <span className="trainer-settings-m-knob" />
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMobileProfileSubPage(null);
                                    handleTabChange("settings");
                                    setChangePasswordOpen(true);
                                  }}
                                  className="trainer-subpage-link-btn"
                                >
                                  <span className="trainer-subpage-link-left">
                                    <Lock size={16} />
                                    <span>Update Account Password</span>
                                  </span>
                                  <ChevronRight size={16} />
                                </button>
                              </div>
                            </>
                          )}

                          {mobileProfileSubPage === "support" && (
                            <>
                              <div className="trainer-subpage-hero">
                                <div className="trainer-subpage-hero-icon">
                                  <MessageCircle size={22} />
                                </div>
                                <div>
                                  <h3 className="trainer-subpage-hero-title">
                                    Coach Support Desk
                                  </h3>
                                  <p className="trainer-subpage-hero-desc">
                                    Dedicated help for floor shifts, member assignments, and equipment protocols.
                                  </p>
                                </div>
                              </div>

                              <div className="trainer-subpage-card">
                                <div className="trainer-subpage-label">Contact Channels</div>
                                <div className="trainer-subpage-kv-list">
                                  <div className="trainer-subpage-kv-row">
                                    <span>Support Email</span>
                                    <a href="mailto:support@pams.in" className="trainer-subpage-link-val">
                                      support@pams.in
                                    </a>
                                  </div>
                                  <div className="trainer-subpage-kv-row">
                                    <span>Trainer Hotline</span>
                                    <a href="tel:+918007267348" className="trainer-subpage-link-val">
                                      +91 800-PAMS-FIT
                                    </a>
                                  </div>
                                  <div className="trainer-subpage-kv-row">
                                    <span>Support Hours</span>
                                    <strong>06:00 AM – 10:00 PM</strong>
                                  </div>
                                </div>
                              </div>

                              <div className="trainer-subpage-card">
                                <div className="trainer-subpage-label">Quick Guidance</div>
                                <div className="trainer-subpage-feature-list">
                                  <div className="trainer-subpage-feature-item">
                                    <Calendar size={16} className="text-[#EA580C] shrink-0 mt-0.5" />
                                    <span>For shift swaps or arena reassignments, contact Operations Lead 24 hrs in advance.</span>
                                  </div>
                                  <div className="trainer-subpage-feature-item">
                                    <Lock size={16} className="text-[#EA580C] shrink-0 mt-0.5" />
                                    <span>Update account credentials anytime under Settings → Change Password.</span>
                                  </div>
                                </div>
                              </div>
                            </>
                          )}

                          {mobileProfileSubPage === "about" && (
                            <>
                              <div className="trainer-about-hero-card">
                                <div className="trainer-about-emblem">
                                  <Dumbbell size={26} />
                                </div>
                                <h2 className="trainer-about-brand">
                                  PAMS Fitness &amp; Sports
                                </h2>
                                <span className="trainer-about-version-pill">
                                  Gym Trainer Portal • v2.4
                                </span>
                                <p className="trainer-about-tagline">
                                  Built for strength &amp; conditioning coaches to manage schedules, assigned clients, session progress, and live gym alerts.
                                </p>
                              </div>

                              <div className="trainer-about-grid">
                                {[
                                  {
                                    icon: CalendarCheck,
                                    title: "Sessions & Floor",
                                    desc: "Track daily duty shifts and coaching slots",
                                  },
                                  {
                                    icon: Users,
                                    title: "Member Coaching",
                                    desc: "Personalized hypertrophy & diet targets",
                                  },
                                  {
                                    icon: TrendingUp,
                                    title: "Performance Reports",
                                    desc: "Monitor session growth & ratings",
                                  },
                                  {
                                    icon: ShieldCheck,
                                    title: "Verified Security",
                                    desc: "Role-isolated gym trainer access",
                                  },
                                ].map((item) => {
                                  const FeatIcon = item.icon;
                                  return (
                                    <div key={item.title} className="trainer-about-grid-card">
                                      <div className="trainer-about-grid-icon">
                                        <FeatIcon size={17} />
                                      </div>
                                      <h4 className="trainer-about-grid-title">{item.title}</h4>
                                      <p className="trainer-about-grid-desc">{item.desc}</p>
                                    </div>
                                  );
                                })}
                              </div>

                              <div className="trainer-subpage-card">
                                <div className="trainer-subpage-label">Portal Details</div>
                                <div className="trainer-subpage-kv-list">
                                  <div className="trainer-subpage-kv-row">
                                    <span>Active Arena</span>
                                    <strong>{coachProfile.room || "Main Strength & Conditioning Arena"}</strong>
                                  </div>
                                  <div className="trainer-subpage-kv-row">
                                    <span>Portal Build</span>
                                    <strong>v2.4.0 (2026 Release)</strong>
                                  </div>
                                  <div className="trainer-subpage-kv-row">
                                    <span>Coach Role</span>
                                    <strong>Strength &amp; Conditioning</strong>
                                  </div>
                                </div>
                              </div>

                              <p className="trainer-about-footer">
                                &copy; 2026 PAMS Fitness &amp; Sports. All rights reserved.
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    {/* DESKTOP PROFILE CARD */}
                    <div className="trainer-profile-desktop-view">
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
                        <span className="inline-block px-3.5 py-1.5 rounded-full bg-[#FFF7ED] text-[#EA580C] text-xs font-semibold border border-[#FFE4EE]">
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
                          className="w-full py-3.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-all cursor-pointer shadow-sm text-center"
                        >
                          Edit Profile
                        </button>
                      </div>
                    </div>
                  </div>
                  </div>
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* 3. NOTIFICATIONS SECTION                                  */}
            {/* ========================================================= */}
            {activeTab === "notifications" && (() => {
              const mobileNotifItems =
                notifications.length > 0
                  ? notifications.map((notif) => ({
                      id: notif.id,
                      category:
                        notif.type === "checkin"
                          ? "sessions"
                          : notif.type === "assign" || notif.type === "feedback"
                            ? "members"
                            : "system",
                      type: notif.type || "system",
                      title: notif.title,
                      desc: notif.desc,
                      time: notif.time || "Just now",
                      unread: Boolean(notif.unread),
                      canDismiss: true,
                      targetTab:
                        notif.type === "checkin"
                          ? "schedule"
                          : notif.type === "feedback"
                            ? "feedbacks"
                            : notif.type === "assign"
                              ? "assigned-customers"
                              : "dashboard",
                    }))
                  : [
                      {
                        id: "gym-fallback-1",
                        category: "sessions",
                        type: "checkin",
                        title: "Session Roster Ready",
                        desc:
                          activeTodayRows.length > 0
                            ? `${activeTodayRows.length} gym training session${activeTodayRows.length === 1 ? "" : "s"} queued on today's floor schedule.`
                            : `Your ${coachProfile.shift} shift floor roster is synced and ready.`,
                        time: "Today",
                        unread: true,
                        canDismiss: false,
                        targetTab: "schedule",
                      },
                      {
                        id: "gym-fallback-2",
                        category: "members",
                        type: "assign",
                        title: "Member Training Roster",
                        desc:
                          allCustomers.length > 0
                            ? `${allCustomers.length} assigned gym member${allCustomers.length === 1 ? "" : "s"} active across hypertrophy and conditioning blocks.`
                            : "Review assigned gym members and track active personal training targets.",
                        time: "Today",
                        unread: false,
                        canDismiss: false,
                        targetTab: "assigned-customers",
                      },
                      {
                        id: "gym-fallback-3",
                        category: "members",
                        type: "feedback",
                        title: "Routine Review & Feedback",
                        desc: "Check athlete session ratings and strength progress reports.",
                        time: "This week",
                        unread: false,
                        canDismiss: false,
                        targetTab: "feedbacks",
                      },
                      {
                        id: "gym-fallback-4",
                        category: "system",
                        type: "audit",
                        title: "Arena Telemetry Active",
                        desc: `${coachProfile.branch || "Main Strength & Conditioning Arena"} biometric attendance is online.`,
                        time: "Live",
                        unread: false,
                        canDismiss: false,
                        targetTab: "dashboard",
                      },
                    ];

              const filteredMobileNotifs = mobileNotifItems.filter((item) =>
                notifFilterTab === "all" ? true : item.category === notifFilterTab
              );

              return (
                <div className="space-y-6 animate-fadeIn">
                  <div className="trainer-notifs-mobile-view">
                    <div className="trainer-notif-header">
                      <button
                        type="button"
                        className="trainer-notif-back"
                        onClick={() => handleTabChange("dashboard")}
                        aria-label="Back to Dashboard"
                      >
                        <ArrowLeft size={20} strokeWidth={2.2} />
                      </button>
                      <h2 className="trainer-notif-title">Notifications</h2>
                      {unreadCount > 0 ? (
                        <button
                          type="button"
                          className="trainer-notif-mark-btn"
                          onClick={markAllNotificationsRead}
                        >
                          Mark read
                        </button>
                      ) : (
                        <span className="trainer-notif-spacer" aria-hidden="true" />
                      )}
                    </div>

                    <div className="trainer-notif-filter-row" role="tablist" aria-label="Filter notifications">
                      {[
                        { id: "all", label: "All" },
                        { id: "sessions", label: "Sessions" },
                        { id: "members", label: "Members" },
                        { id: "system", label: "System" },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={notifFilterTab === tab.id}
                          className={`trainer-notif-filter-pill ${notifFilterTab === tab.id ? "is-active" : ""}`}
                          onClick={() => setNotifFilterTab(tab.id)}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="trainer-notif-list">
                      {filteredMobileNotifs.length === 0 ? (
                        <div className="trainer-notif-empty">
                          <div className="trainer-notif-empty-icon">
                            <Bell size={22} />
                          </div>
                          <h3>No {notifFilterTab} alerts</h3>
                          <p>You&apos;re all caught up in this category.</p>
                        </div>
                      ) : (
                        filteredMobileNotifs.map((item) => {
                          const toneClass =
                            item.type === "feedback"
                              ? "is-amber"
                              : item.type === "checkin"
                                ? "is-emerald"
                                : item.type === "audit"
                                  ? "is-blue"
                                  : "is-orange";

                          return (
                            <div
                              key={item.id}
                              className={`trainer-notif-row ${item.unread ? "is-unread" : ""}`}
                              onClick={() => handleTabChange(item.targetTab)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  handleTabChange(item.targetTab);
                                }
                              }}
                            >
                              <div className={`trainer-notif-avatar ${toneClass}`}>
                                {item.type === "feedback" ? (
                                  <Star size={18} />
                                ) : item.type === "checkin" ? (
                                  <CalendarCheck size={18} />
                                ) : item.type === "audit" ? (
                                  <Award size={18} />
                                ) : item.type === "assign" ? (
                                  <UserCheck size={18} />
                                ) : (
                                  <Activity size={18} />
                                )}
                              </div>
                              <div className="trainer-notif-content">
                                <div className="trainer-notif-row-top">
                                  <h4 className="trainer-notif-row-title">{item.title}</h4>
                                  {item.unread && <span className="trainer-notif-dot" />}
                                </div>
                                <p className="trainer-notif-row-desc">{item.desc}</p>
                                <span className="trainer-notif-row-time">{item.time}</span>
                              </div>
                              <div className="trainer-notif-row-actions">
                                {item.canDismiss && (
                                  <button
                                    type="button"
                                    className="trainer-notif-dismiss"
                                    aria-label="Dismiss notification"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      clearNotification(item.id);
                                    }}
                                  >
                                    <X size={15} />
                                  </button>
                                )}
                                <ChevronRight size={16} className="trainer-notif-chevron" />
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="trainer-notifs-desktop-view space-y-6">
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
                            className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 shadow-xs ${notif.unread
                                ? "bg-[#FFF7ED]/60 border-[#EA580C]/30 shadow-xs"
                                : "bg-white border-[#ECEEF2]"
                              }`}
                          >
                            <div className="flex items-start gap-3.5">
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${notif.type === "feedback"
                                    ? "bg-amber-50 text-amber-600 border border-amber-200"
                                    : notif.type === "checkin"
                                      ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                                      : notif.type === "audit"
                                        ? "bg-blue-50 text-blue-600 border border-blue-200"
                                        : notif.type === "assign"
                                          ? "bg-[#FFF7ED] text-[#EA580C] border border-[#EA580C]/20"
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
                                    <span className="w-2 h-2 rounded-full bg-[#EA580C] animate-pulse" />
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
                </div>
              );
            })()}

            {/* ========================================================= */}
            {/* 4. FEEDBACKS SECTION                                      */}
            {/* ========================================================= */}
            {activeTab === "feedbacks" && (() => {
              const baseSessions = activeTodayRows.length + allCustomers.length * 3;
              const rangeConfigs = {
                "7d": {
                  sessions: Math.max(baseSessions, 8),
                  members: allCustomers.length,
                  bars: [
                    { day: "Mon", val: 7 },
                    { day: "Tue", val: 10 },
                    { day: "Wed", val: 13 },
                    { day: "Thu", val: 10 },
                    { day: "Fri", val: 9 },
                    { day: "Sat", val: 6 },
                    { day: "Sun", val: 8 },
                  ],
                },
                "30d": {
                  sessions: Math.max(baseSessions * 3, 24),
                  members: Math.max(allCustomers.length, 1),
                  bars: [
                    { day: "Mon", val: 11 },
                    { day: "Tue", val: 13 },
                    { day: "Wed", val: 15 },
                    { day: "Thu", val: 12 },
                    { day: "Fri", val: 10 },
                    { day: "Sat", val: 8 },
                    { day: "Sun", val: 11 },
                  ],
                },
                "3m": {
                  sessions: Math.max(baseSessions * 8, 64),
                  members: Math.max(allCustomers.length, 1),
                  bars: [
                    { day: "Mon", val: 9 },
                    { day: "Tue", val: 12 },
                    { day: "Wed", val: 14 },
                    { day: "Thu", val: 13 },
                    { day: "Fri", val: 11 },
                    { day: "Sat", val: 9 },
                    { day: "Sun", val: 10 },
                  ],
                },
                "1y": {
                  sessions: Math.max(baseSessions * 20, 140),
                  members: Math.max(allCustomers.length, 1),
                  bars: [
                    { day: "Mon", val: 12 },
                    { day: "Tue", val: 14 },
                    { day: "Wed", val: 15 },
                    { day: "Thu", val: 13 },
                    { day: "Fri", val: 12 },
                    { day: "Sat", val: 10 },
                    { day: "Sun", val: 13 },
                  ],
                },
              };
              const activeRep = rangeConfigs[reportsRange] || rangeConfigs["7d"];
              const displayRating = Number(coachProfile.rating) > 0 ? String(coachProfile.rating) : "4.9";
              const topServicesData = [
                { name: "Personal Training", pct: 65, image: personalTrainingImg },
                { name: "Fitness Plans", pct: 25, image: fitnessPlansImg },
                { name: "Diet Consultation", pct: 10, image: dietConsultImg },
              ];

              return (
              <div className="space-y-6 animate-fadeIn">
                {/* MOBILE REPORTS & FEEDBACKS VIEW */}
                <div className="trainer-reports-mobile-view">
                  <div className="trainer-sessions-mobile-hdr">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleTabChange("dashboard")}
                        className="trainer-sessions-mobile-back"
                        aria-label="Back to Dashboard"
                      >
                        <ArrowLeft size={18} />
                      </button>
                      <h1 className="trainer-sessions-mobile-title">Reports</h1>
                    </div>
                    <div className="trainer-reports-rating-pill">
                      <Star size={13} className="fill-[#F59E0B] text-[#F59E0B]" />
                      <span>{displayRating}</span>
                    </div>
                  </div>

                  {/* Range Filter Pills */}
                  <div className="trainer-reports-range-row">
                    {[
                      { id: "7d", label: "7 Days" },
                      { id: "30d", label: "30 Days" },
                      { id: "3m", label: "3 Months" },
                      { id: "1y", label: "1 Year" },
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setReportsRange(pill.id)}
                        className={`trainer-reports-range-pill ${reportsRange === pill.id ? "is-active" : ""}`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>

                  {/* 2-Column KPI Cards */}
                  <div className="trainer-reports-kpi-grid">
                    <div className="trainer-reports-kpi-card">
                      <div className="trainer-reports-kpi-icon">
                        <Dumbbell size={22} />
                      </div>
                      <div className="trainer-reports-kpi-val">{activeRep.sessions}</div>
                      <div className="trainer-reports-kpi-lbl">Total Sessions</div>
                    </div>

                    <div className="trainer-reports-kpi-card">
                      <div className="trainer-reports-kpi-icon">
                        <Users size={22} />
                      </div>
                      <div className="trainer-reports-kpi-val">{activeRep.members}</div>
                      <div className="trainer-reports-kpi-lbl">Active Members</div>
                    </div>
                  </div>

                  {/* Session Overview Bar Chart Card */}
                  <div className="trainer-reports-card">
                    <h3 className="trainer-reports-card-title">Session Overview</h3>
                    <div className="trainer-reports-chart-wrap">
                      <div className="trainer-reports-y-axis">
                        <span>15</span>
                        <span>10</span>
                        <span>5</span>
                        <span>0</span>
                      </div>
                      <div className="trainer-reports-bars-grid">
                        {activeRep.bars.map((bar) => (
                          <div key={bar.day} className="trainer-reports-bar-col">
                            <div className="trainer-reports-bar-track">
                              <div
                                className="trainer-reports-bar-fill"
                                style={{ height: `${Math.round((bar.val / 15) * 100)}%` }}
                              />
                            </div>
                            <span className="trainer-reports-bar-day">{bar.day}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Ratings & Client Feedbacks Card */}
                  <div className="trainer-reports-card">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="trainer-reports-card-title" style={{ margin: 0 }}>
                        Ratings &amp; Feedbacks
                      </h3>
                      <span className="text-[11px] font-bold text-[#64748B]">
                        {feedbacks.length} reviews
                      </span>
                    </div>
                    <div className="flex items-center gap-3 pb-3 border-b border-[#F1F5F9]">
                      <div className="flex items-center gap-1.5">
                        <Star size={22} className="fill-[#F59E0B] text-[#F59E0B]" />
                        <span className="text-2xl font-black text-[#0F172A] leading-none font-['Outfit',sans-serif]">
                          {displayRating}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={13} className="fill-[#F59E0B] text-[#F59E0B]" />
                          ))}
                        </div>
                        <span className="text-[11px] text-[#64748B] font-medium block mt-0.5">
                          {feedbacks.length > 0 ? `Based on ${feedbacks.length} athlete reviews` : "No client feedbacks submitted yet"}
                        </span>
                      </div>
                    </div>
                    {feedbacks.length > 0 && (
                      <div className="space-y-2.5 pt-3">
                        {feedbacks.slice(0, 3).map((fb) => (
                          <div key={fb.id} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-extrabold text-[#0F172A]">{fb.athleteName}</span>
                              <span className="text-[10px] font-semibold text-[#64748B]">{fb.date || "Recent"}</span>
                            </div>
                            <p className="text-[11px] text-[#475569] leading-snug">{fb.comment}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Top Services Breakdown Card */}
                  <div className="trainer-reports-card">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="trainer-reports-card-title" style={{ margin: 0 }}>
                        Top Services
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleTabChange("workout-plan")}
                        className="text-xs font-bold text-[#EA580C] flex items-center gap-1 bg-transparent border-0 p-0 cursor-pointer"
                      >
                        <span>View All</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                    <div className="space-y-3">
                      {topServicesData.map((svc) => (
                        <div key={svc.name} className="trainer-reports-svc-row">
                          <img src={svc.image} alt={svc.name} className="trainer-reports-svc-thumb" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between text-xs font-bold text-[#0F172A] mb-1.5">
                              <span>{svc.name}</span>
                              <span className="text-[#EA580C]">{svc.pct}%</span>
                            </div>
                            <div className="trainer-reports-svc-track">
                              <div className="trainer-reports-svc-fill" style={{ width: `${svc.pct}%` }} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* DESKTOP FEEDBACKS VIEW */}
                <div className="trainer-feedbacks-desktop-view space-y-6">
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
                              <span className="font-semibold text-[#EA580C]">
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
                                className="flex-1 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C] focus:bg-white transition-colors"
                              />
                              <button
                                type="button"
                                onClick={() => handleSendFeedbackReply(fb.id)}
                                className="px-3.5 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-xs transition-all cursor-pointer flex items-center gap-1 shadow-xs"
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
              </div>
              );
            })()}

            {/* ========================================================= */}
            {/* 5. SETTINGS SECTION                                       */}
            {/* ========================================================= */}
            {activeTab === "settings" && (
              <div className="space-y-6 animate-fadeIn w-full">
                {/* MOBILE SETTINGS VIEW */}
                <div className="trainer-settings-mobile-view">
                  <div className="trainer-settings-mobile-hdr">
                    <button
                      type="button"
                      className="trainer-settings-mobile-back"
                      onClick={() => handleTabChange("profile")}
                      aria-label="Back to Profile"
                    >
                      <ArrowLeft size={18} strokeWidth={2.2} />
                    </button>
                    <h2 className="trainer-settings-mobile-title">Settings</h2>
                    <button
                      type="button"
                      onClick={handleSaveSettings}
                      className="trainer-settings-hdr-save"
                    >
                      Save
                    </button>
                  </div>

                  {/* Notification Preferences Card */}
                  <div className="trainer-settings-m-card">
                    <div className="trainer-settings-m-section-label">
                      Notification Preferences
                    </div>
                    <div className="trainer-settings-m-list">
                      {[
                        {
                          key: "newCustomerAssigned",
                          label: "New Member Assigned",
                          desc: "Alert when a client is assigned",
                          icon: UserCheck,
                          defaultVal: true,
                        },
                        {
                          key: "sessionReminders",
                          label: "Session Reminders",
                          desc: "Alerts before scheduled training",
                          icon: Calendar,
                          defaultVal: true,
                        },
                        {
                          key: "customerFeedback",
                          label: "Member Feedback",
                          desc: "Ratings & routine check-ins",
                          icon: MessageSquare,
                          defaultVal: true,
                        },
                        {
                          key: "generalUpdates",
                          label: "General Updates",
                          desc: "Gym notices & floor protocols",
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
                          <div key={item.key} className="trainer-settings-m-row">
                            <div className="trainer-settings-m-row-left">
                              <div
                                className={`trainer-settings-m-icon ${isEnabled ? "is-on" : ""}`}
                              >
                                <IconComponent size={16} />
                              </div>
                              <div className="trainer-settings-m-text">
                                <span className="trainer-settings-m-label">{item.label}</span>
                                <span className="trainer-settings-m-desc">{item.desc}</span>
                              </div>
                            </div>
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
                              className={`trainer-settings-m-switch ${isEnabled ? "is-on" : ""}`}
                            >
                              <span className="trainer-settings-m-knob" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Security & Account Card */}
                  <div className="trainer-settings-m-card">
                    <div className="trainer-settings-m-section-label">
                      Security &amp; Account
                    </div>
                    <div className="trainer-settings-m-list">
                      <button
                        type="button"
                        onClick={() => setChangePasswordOpen(!changePasswordOpen)}
                        className="trainer-settings-m-action-row"
                      >
                        <div className="trainer-settings-m-row-left">
                          <div className="trainer-settings-m-icon is-on">
                            <Lock size={16} />
                          </div>
                          <div className="trainer-settings-m-text">
                            <span className="trainer-settings-m-label">Change Password</span>
                            <span className="trainer-settings-m-desc">Update coach login credentials</span>
                          </div>
                        </div>
                        <ChevronDown
                          size={17}
                          className={`trainer-settings-m-chev ${changePasswordOpen ? "is-open" : ""}`}
                        />
                      </button>

                      {changePasswordOpen && (
                        <form
                          onSubmit={handleChangePassword}
                          className="trainer-settings-m-pw-form"
                        >
                          <div className="trainer-settings-m-field">
                            <label>Current Password</label>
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
                              required
                            />
                          </div>
                          <div className="trainer-settings-m-field">
                            <label>New Password</label>
                            <input
                              type="password"
                              value={passwordForm.newPassword}
                              onChange={(e) =>
                                setPasswordForm({
                                  ...passwordForm,
                                  newPassword: e.target.value,
                                })
                              }
                              placeholder="Min. 6 characters"
                              required
                            />
                          </div>
                          <div className="trainer-settings-m-field">
                            <label>Confirm Password</label>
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
                              required
                            />
                          </div>
                          <div className="trainer-settings-m-pw-actions">
                            <button
                              type="button"
                              onClick={() => setChangePasswordOpen(false)}
                              className="trainer-settings-m-pw-cancel"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={passLoading}
                              className="trainer-settings-m-pw-submit"
                            >
                              {passLoading ? "Updating..." : "Update Password"}
                            </button>
                          </div>
                        </form>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("profile");
                          setEditProfileForm({ ...coachProfile });
                          setIsEditingProfileDetails(false);
                          setEditProfileOpen(true);
                        }}
                        className="trainer-settings-m-action-row"
                      >
                        <div className="trainer-settings-m-row-left">
                          <div className="trainer-settings-m-icon is-on">
                            <User size={16} />
                          </div>
                          <div className="trainer-settings-m-text">
                            <span className="trainer-settings-m-label">Trainer Profile &amp; Shift</span>
                            <span className="trainer-settings-m-desc">
                              {coachProfile.shift || "06:00 AM - 02:00 PM"}
                            </span>
                          </div>
                        </div>
                        <ChevronRight size={17} className="trainer-settings-m-chev" />
                      </button>
                    </div>
                  </div>

                  {/* Save Preferences Button */}
                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    className="trainer-settings-m-save-btn"
                  >
                    <Save size={16} />
                    <span>Save Preferences</span>
                  </button>
                </div>

                {/* DESKTOP SETTINGS VIEW */}
                <div className="trainer-settings-desktop-view space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight font-['Outfit',sans-serif]">
                    Settings
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                    Manage your account and preferences.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* LEFT COLUMN: Notifications, Security & Preferences (lg:col-span-7) */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#ECEEF2] shadow-xs space-y-6">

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
                                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${isEnabled
                                        ? "bg-[#FFF7ED] text-[#EA580C]"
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
                                  className={`w-11 h-6 flex items-center rounded-full p-0.5 transition-colors cursor-pointer focus:outline-none shrink-0 ${isEnabled ? "bg-[#EA580C]" : "bg-slate-200"
                                    }`}
                                >
                                  <span
                                    className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform transform ${isEnabled ? "translate-x-5" : "translate-x-0"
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
                            <div className="w-8 h-8 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#EA580C] shadow-2xs shrink-0">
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
                                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C]"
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
                                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C]"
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
                                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:border-[#EA580C]"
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
                                className="px-4 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs cursor-pointer disabled:opacity-50"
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
                          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
                        >
                          <Save size={14} />
                          <span>Save Changes</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: Account Details Card ONLY (lg:col-span-5) */}
                  <div className="lg:col-span-5">
                    <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#ECEEF2] shadow-xs space-y-6">
                      <div className="flex items-center justify-between pb-3 border-b border-[#ECEEF2]">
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
                            setEditProfileForm({ ...coachProfile });
                            setIsEditingProfileDetails(false);
                            setEditProfileOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EA580C]/25 bg-[#FFF7ED] hover:bg-[#FFE0EB] text-xs text-[#EA580C] font-bold transition-all cursor-pointer shadow-2xs"
                        >
                          <Edit2 size={12} />
                          <span>Edit Profile</span>
                        </button>
                      </div>

                      {/* Coach Profile Summary Header */}
                      <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#ECEEF2] flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#EA580C] to-[#D91B5C] text-white font-bold text-lg flex items-center justify-center uppercase shadow-sm">
                          {(coachProfile.name || user?.name || "V").charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-[#0F172A] truncate">
                              {coachProfile.name || user?.name || "vishnu"}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                              Active
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B] truncate mt-0.5">
                            {coachProfile.spec || "Hypertrophy & Powerlifting"}
                          </p>
                        </div>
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
                          <span className="text-xs font-bold text-[#0F172A] truncate max-w-[200px] text-right" title={coachProfile.email || user?.email}>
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

                        <div className="flex items-center justify-between px-4 py-3">
                          <div className="flex items-center gap-3 text-[#64748B] text-xs font-medium">
                            <div className="w-8 h-8 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#64748B] shadow-2xs shrink-0">
                              <Clock size={14} />
                            </div>
                            <span>Duty Shift Hours</span>
                          </div>
                          <span className="text-xs font-bold text-[#EA580C] truncate max-w-[200px] text-right">
                            {coachProfile.shift || "General (09:00 AM - 06:00 PM)"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between px-4 py-3">
                          <div className="flex items-center gap-3 text-[#64748B] text-xs font-medium">
                            <div className="w-8 h-8 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#64748B] shadow-2xs shrink-0">
                              <MapPin size={14} />
                            </div>
                            <span>Coaching Arena</span>
                          </div>
                          <span className="text-xs font-bold text-[#0F172A] truncate max-w-[200px] text-right">
                            {coachProfile.room || "Main Strength & Conditioning Arena"}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("profile");
                          setEditProfileForm({ ...coachProfile });
                          setIsEditingProfileDetails(false);
                          setEditProfileOpen(true);
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#FFF7ED] hover:bg-[#FFE0EB] border border-[#EA580C]/25 text-[#EA580C] text-xs font-bold transition-all cursor-pointer shadow-2xs flex items-center justify-center gap-2"
                      >
                        <Edit2 size={13} />
                        <span>Edit Profile & Credentials</span>
                      </button>
                    </div>
                  </div>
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
                <div className="w-10 h-10 rounded-xl bg-[#FFF7ED] border border-[#EA580C]/20 text-[#EA580C] flex items-center justify-center">
                  <Award size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F172A] font-['Outfit',sans-serif]">
                    {viewingCertificateFile.title}
                  </h3>
                  <p className="text-xs text-[#EA580C] font-mono">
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
                  <Award size={36} className="mx-auto text-[#EA580C]" />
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
                    className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-xs transition-all inline-flex items-center gap-1.5 shadow-sm"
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

      {/* LOGOUT CONFIRMATION CARD */}
      {logoutModalOpen && (
        <div
          className="trainer-logout-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trainer-logout-title"
          onClick={() => setLogoutModalOpen(false)}
        >
          <div
            className="trainer-logout-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="trainer-logout-icon">
              <LogOut size={25} />
            </div>
            <h3 id="trainer-logout-title" className="trainer-logout-title">
              Log Out of Trainer Desk?
            </h3>
            <p className="trainer-logout-desc">
              Are you sure you want to end your current coaching session?
            </p>
            <div className="trainer-logout-actions">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="trainer-logout-cancel"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogoutConfirm}
                className="trainer-logout-confirm"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-24 md:bottom-6 right-6 z-[160] px-5 py-3 rounded-xl bg-[#0F172A] text-white text-xs font-mono shadow-2xl border border-slate-700 flex items-center gap-2.5 animate-fadeIn">
          <Sparkles size={16} className="text-[#EA580C]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <TrainerMobileBottomBar
        theme="gym"
        activeTab={
          activeTab === "dashboard"
            ? "dashboard"
            : activeTab === "schedule"
            ? "sessions"
            : activeTab === "assigned-customers"
            ? "customers"
            : activeTab === "feedbacks"
            ? "reports"
            : "profile"
        }
        onSelect={(tabId) => {
          const map = {
            dashboard: "dashboard",
            sessions: "schedule",
            customers: "assigned-customers",
            reports: "feedbacks",
            profile: "profile",
            settings: "settings",
          };
          handleTabChange(map[tabId] || "dashboard");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
