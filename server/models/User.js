const mongoose = require("mongoose");

const educationSchema = new mongoose.Schema(
  {
    institution: {
      type: String,
      required: true,
      trim: true,
    },
    degree: {
      type: String,
      required: true,
      trim: true,
    },
    fieldOfStudy: String,
    startYear: Number,
    endYear: Number,
    grade: String,
  },
  { _id: false }
);


const experienceSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    location: String,
    startDate: Date,
    endDate: Date,
    currentlyWorking: {
      type: Boolean,
      default: false,
    },
    description: String,
  },
  { _id: false }
);

const candidateProjectSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },

        description: {
            type: String,
            trim: true,
            maxlength: 1500,
            default: "",
        },

        technologies: {
            type: [
                {
                    type: String,
                    trim: true,
                    maxlength: 80,
                },
            ],
            default: [],
            validate: {
                validator: (items) => items.length <= 30,
                message: "A project can contain at most 30 technologies",
            },
        },

        url: {
            type: String,
            trim: true,
            maxlength: 500,
            default: "",
            validate: {
                validator: (value) => {
                    if (!value) return true;

                    try {
                        const parsed = new URL(value);

                        return [
                            "http:",
                            "https:",
                        ].includes(parsed.protocol);
                    } catch {
                        return false;
                    }
                },
                message: "Project URL must be a valid HTTP or HTTPS URL",
            },
        },
    },
    {
        _id: true,
    }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email"],
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    role: {
      type: String,
      enum: ["candidate", "admin"],
      default: "candidate",
    },

    phone: {
      type: String,
      default: "",
    },

    location: {
      type: String,
      default: "",
    },

    headline: {
      type: String,
      default: "",
    },

    bio: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    avatar: {
      type: String,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
    },

    education: {
      type: [educationSchema],
      default: [],
    },

    experience: {
      type: [experienceSchema],
      default: [],
    },

    projects: {
      type: [candidateProjectSchema],
      default: [],
      validate: {
        validator: (items) => items.length <= 20,
        message: "A profile can contain at most 20 projects",
     },
    },

    resume: {
      filename: String,
      originalName: String,
      mimetype: String,
      size: Number,
      uploadedAt: Date,
    },

    links: {
      linkedin: {
        type: String,
        default: "",
      },
      github: {
        type: String,
        default: "",
      },
      portfolio: {
        type: String,
        default: "",
      },
    },

    preferences: {
      categories: {
        type: [String],
        default: [],
      },
      locations: {
        type: [String],
        default: [],
      },
      workModes: {
        type: [String],
        default: [],
      },
      expectedSalary: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);