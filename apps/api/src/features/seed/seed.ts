import "dotenv/config";
import { prisma } from "../../lib/prisma.js";

async function main() {
  console.info("🌱 Seeding Blue Health database...");

  // Clean existing data in correct order
  await prisma.assignment.deleteMany();
  await prisma.availabilityEntry.deleteMany();
  await prisma.leaveRequest.deleteMany();
  await prisma.shiftInstance.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.staffProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.shiftTemplate.deleteMany();
  await prisma.location.deleteMany();
  await prisma.ortRule.deleteMany();
  await prisma.holidayAccrualRule.deleteMany();
  await prisma.appSetting.deleteMany();

  // 1. Create Location
  const location = await prisma.location.create({
    data: {
      name: "Blue Health Amsterdam",
      address: "Keizersgracht 123, 1015 CJ Amsterdam",
      isActive: true,
    },
  });
  console.info("✓ Location created");

  // 2. Create ShiftTemplates
  const morningTemplate = await prisma.shiftTemplate.create({
    data: {
      locationId: location.id,
      shiftType: "MORNING",
      startTime: "08:00",
      endTime: "13:00",
      isActive: true,
      minDoctors: 1,
      minNurses: 1,
      minFrontDesk: 1,
    },
  });
  const middayTemplate = await prisma.shiftTemplate.create({
    data: {
      locationId: location.id,
      shiftType: "MIDDAY",
      startTime: "12:00",
      endTime: "17:00",
      isActive: true,
      minDoctors: 1,
      minNurses: 1,
      minFrontDesk: 1,
    },
  });
  const eveningTemplate = await prisma.shiftTemplate.create({
    data: {
      locationId: location.id,
      shiftType: "EVENING",
      startTime: "16:00",
      endTime: "21:00",
      isActive: true,
      minDoctors: 1,
      minNurses: 1,
      minFrontDesk: 1,
    },
  });
  console.info("✓ Shift templates created");

  // 3. Create Users with StaffProfiles
  const admin = await prisma.user.create({
    data: {
      email: "admin@bluehealth.co",
      name: "Admin User",
      role: "ADMIN",
      isActive: true,
      staffProfile: {
        create: {
          contractType: "FIXED_FULL_TIME",
          maxHoursPerWeek: 40,
          locationId: location.id,
          preferredShifts: JSON.stringify(["MORNING", "MIDDAY"]),
          holidayBalance: 160,
          holidayAccrued: 20,
          startDate: new Date("2022-01-01"),
        },
      },
    },
  });

  const drAnna = await prisma.user.create({
    data: {
      email: "dr.anna@bluehealth.co",
      name: "Dr. Anna Visser",
      role: "DOCTOR",
      isActive: true,
      staffProfile: {
        create: {
          contractType: "FIXED_FULL_TIME",
          maxHoursPerWeek: 36,
          locationId: location.id,
          preferredShifts: JSON.stringify(["MORNING"]),
          holidayBalance: 200,
          holidayAccrued: 24,
          startDate: new Date("2021-03-15"),
        },
      },
    },
  });

  const drBen = await prisma.user.create({
    data: {
      email: "dr.ben@bluehealth.co",
      name: "Dr. Ben Mulder",
      role: "DOCTOR",
      isActive: true,
      staffProfile: {
        create: {
          contractType: "FIXED_PART_TIME",
          maxHoursPerWeek: 24,
          locationId: location.id,
          preferredShifts: JSON.stringify(["MIDDAY"]),
          holidayBalance: 140,
          holidayAccrued: 16,
          startDate: new Date("2022-06-01"),
        },
      },
    },
  });

  const drCara = await prisma.user.create({
    data: {
      email: "dr.cara@bluehealth.co",
      name: "Dr. Cara de Jong",
      role: "DOCTOR",
      isActive: true,
      staffProfile: {
        create: {
          contractType: "FREELANCER",
          maxHoursPerWeek: 20,
          locationId: location.id,
          preferredShifts: JSON.stringify(["EVENING", "MIDDAY"]),
          holidayBalance: 80,
          holidayAccrued: 0,
          startDate: new Date("2023-09-01"),
        },
      },
    },
  });

  const nurseDiana = await prisma.user.create({
    data: {
      email: "nurse.diana@bluehealth.co",
      name: "Diana Bakker",
      role: "NURSE",
      isActive: true,
      staffProfile: {
        create: {
          contractType: "FIXED_FULL_TIME",
          maxHoursPerWeek: 36,
          locationId: location.id,
          preferredShifts: JSON.stringify(["MORNING", "MIDDAY"]),
          holidayBalance: 180,
          holidayAccrued: 22,
          startDate: new Date("2021-09-01"),
        },
      },
    },
  });

  const nurseErik = await prisma.user.create({
    data: {
      email: "nurse.erik@bluehealth.co",
      name: "Erik van Dam",
      role: "NURSE",
      isActive: true,
      staffProfile: {
        create: {
          contractType: "FIXED_PART_TIME",
          maxHoursPerWeek: 24,
          locationId: location.id,
          preferredShifts: JSON.stringify(["MORNING"]),
          holidayBalance: 120,
          holidayAccrued: 14,
          startDate: new Date("2022-04-01"),
        },
      },
    },
  });

  const nurseFiona = await prisma.user.create({
    data: {
      email: "nurse.fiona@bluehealth.co",
      name: "Fiona Smits",
      role: "NURSE",
      isActive: true,
      staffProfile: {
        create: {
          contractType: "FLEXIBLE_PART_TIME",
          maxHoursPerWeek: 32,
          locationId: location.id,
          preferredShifts: JSON.stringify(["MIDDAY", "EVENING"]),
          holidayBalance: 160,
          holidayAccrued: 18,
          startDate: new Date("2023-01-15"),
        },
      },
    },
  });

  const nurseGeorge = await prisma.user.create({
    data: {
      email: "nurse.george@bluehealth.co",
      name: "George Peeters",
      role: "NURSE",
      isActive: true,
      staffProfile: {
        create: {
          contractType: "ZERO_HOURS",
          maxHoursPerWeek: 16,
          locationId: location.id,
          preferredShifts: JSON.stringify(["EVENING"]),
          holidayBalance: 40,
          holidayAccrued: 4,
          startDate: new Date("2024-02-01"),
        },
      },
    },
  });

  const receptionHana = await prisma.user.create({
    data: {
      email: "reception.hana@bluehealth.co",
      name: "Hana Jansen",
      role: "FRONT_DESK",
      isActive: true,
      staffProfile: {
        create: {
          contractType: "FIXED_FULL_TIME",
          maxHoursPerWeek: 40,
          locationId: location.id,
          preferredShifts: JSON.stringify(["MORNING", "MIDDAY"]),
          holidayBalance: 200,
          holidayAccrued: 24,
          startDate: new Date("2020-06-01"),
        },
      },
    },
  });

  const receptionIvan = await prisma.user.create({
    data: {
      email: "reception.ivan@bluehealth.co",
      name: "Ivan Meijer",
      role: "FRONT_DESK",
      isActive: true,
      staffProfile: {
        create: {
          contractType: "FIXED_PART_TIME",
          maxHoursPerWeek: 24,
          locationId: location.id,
          preferredShifts: JSON.stringify(["MIDDAY"]),
          holidayBalance: 120,
          holidayAccrued: 14,
          startDate: new Date("2023-03-01"),
        },
      },
    },
  });

  const ops = await prisma.user.create({
    data: {
      email: "ops@bluehealth.co",
      name: "Ops Manager",
      role: "OPS_MANAGER",
      isActive: true,
      staffProfile: {
        create: {
          contractType: "FIXED_FULL_TIME",
          maxHoursPerWeek: 40,
          locationId: location.id,
          preferredShifts: JSON.stringify(["MORNING", "MIDDAY"]),
          holidayBalance: 160,
          holidayAccrued: 20,
          startDate: new Date("2021-01-01"),
        },
      },
    },
  });
  console.info("✓ Users created (11 total)");

  // 4. Create Schedule for week of 2026-05-25
  const schedule = await prisma.schedule.create({
    data: {
      locationId: location.id,
      name: "Week 22 — 25 mei 2026",
      startDate: new Date("2026-05-25"),
      endDate: new Date("2026-05-31"),
      status: "DRAFT",
      createdById: admin.id,
      notes: "Eerste conceptrooster voor week 22.",
    },
  });
  console.info("✓ Schedule created (DRAFT)");

  // 5. Create ShiftInstances for Mon-Fri (3 shifts each day)
  const weekDays = [
    new Date("2026-05-25"), // Mon
    new Date("2026-05-26"), // Tue
    new Date("2026-05-27"), // Wed
    new Date("2026-05-28"), // Thu
    new Date("2026-05-29"), // Fri
  ];

  const shiftInstances: Array<{ id: string; date: Date; shiftType: string }> = [];
  for (const day of weekDays) {
    for (const [template, shiftType] of [
      [morningTemplate, "MORNING"],
      [middayTemplate, "MIDDAY"],
      [eveningTemplate, "EVENING"],
    ] as const) {
      const instance = await prisma.shiftInstance.create({
        data: {
          scheduleId: schedule.id,
          shiftTemplateId: template.id,
          date: day,
          isOpen: true,
        },
      });
      shiftInstances.push({ id: instance.id, date: day, shiftType });
    }
  }
  console.info("✓ Shift instances created (15 total)");

  // 6. Create Availability Entries for all staff, Mon-Fri
  const allStaff = [drAnna, drBen, drCara, nurseDiana, nurseErik, nurseFiona, nurseGeorge, receptionHana, receptionIvan];

  // Simple pattern: most are available, a couple unavailable on specific days
  for (const staff of allStaff) {
    for (const day of weekDays) {
      // George (zero hours) only available Tue/Thu evenings
      if (staff.id === nurseGeorge.id) {
        const dayIndex = day.getDay();
        if (dayIndex === 2 || dayIndex === 4) {
          await prisma.availabilityEntry.create({
            data: {
              userId: staff.id,
              date: day,
              shiftType: "EVENING",
              status: "AVAILABLE",
            },
          });
        } else {
          await prisma.availabilityEntry.create({
            data: {
              userId: staff.id,
              date: day,
              status: "UNAVAILABLE",
            },
          });
        }
        continue;
      }

      // Dr Ben part-time: available Mon/Wed/Fri mornings and middays
      if (staff.id === drBen.id) {
        const dayIndex = day.getDay();
        const available = dayIndex === 1 || dayIndex === 3 || dayIndex === 5;
        await prisma.availabilityEntry.create({
          data: {
            userId: staff.id,
            date: day,
            status: available ? "AVAILABLE" : "UNAVAILABLE",
          },
        });
        continue;
      }

      // Default: available all week, PREFERRED for their preferred shifts
      const staffProfile = await prisma.staffProfile.findUnique({ where: { userId: staff.id } });
      const preferred: string[] = staffProfile ? (JSON.parse(staffProfile.preferredShifts) as string[]) : [];

      await prisma.availabilityEntry.create({
        data: {
          userId: staff.id,
          date: day,
          status: "AVAILABLE",
          note: "Beschikbaar",
        },
      });

      // Add PREFERRED entries for preferred shifts
      for (const shiftType of preferred.slice(0, 1)) {
        await prisma.availabilityEntry.create({
          data: {
            userId: staff.id,
            date: day,
            shiftType: shiftType as "MORNING" | "MIDDAY" | "EVENING",
            status: "PREFERRED",
          },
        });
      }
    }
  }
  console.info("✓ Availability entries created");

  // 7. Create sample assignments for Monday morning (to demo the planner)
  const mondayMorning = shiftInstances.find(
    (s) => s.date.toDateString() === new Date("2026-05-25").toDateString() && s.shiftType === "MORNING"
  );
  if (mondayMorning) {
    await prisma.assignment.create({
      data: { shiftInstanceId: mondayMorning.id, userId: drAnna.id, hours: 5, isBackup: false, isTraining: false },
    });
    await prisma.assignment.create({
      data: { shiftInstanceId: mondayMorning.id, userId: nurseDiana.id, hours: 5, isBackup: false, isTraining: false },
    });
    await prisma.assignment.create({
      data: { shiftInstanceId: mondayMorning.id, userId: receptionHana.id, hours: 5, isBackup: false, isTraining: false },
    });
  }

  // Monday midday partial
  const mondayMidday = shiftInstances.find(
    (s) => s.date.toDateString() === new Date("2026-05-25").toDateString() && s.shiftType === "MIDDAY"
  );
  if (mondayMidday) {
    await prisma.assignment.create({
      data: { shiftInstanceId: mondayMidday.id, userId: drBen.id, hours: 5, isBackup: false, isTraining: false },
    });
    await prisma.assignment.create({
      data: { shiftInstanceId: mondayMidday.id, userId: nurseFiona.id, hours: 5, isBackup: false, isTraining: false },
    });
    // No receptionist → gap for demo
  }
  console.info("✓ Sample assignments created");

  // 8. Create Leave Requests
  await prisma.leaveRequest.create({
    data: {
      userId: nurseFiona.id,
      startDate: new Date("2026-06-02"),
      endDate: new Date("2026-06-06"),
      type: "HOLIDAY",
      status: "APPROVED",
      note: "Zomervakantie",
      approvedById: admin.id,
      approvedAt: new Date(),
      hours: 40,
    },
  });

  await prisma.leaveRequest.create({
    data: {
      userId: drCara.id,
      startDate: new Date("2026-05-28"),
      endDate: new Date("2026-05-28"),
      type: "SICK",
      status: "PENDING",
      note: "Ziek",
      hours: 8,
    },
  });

  await prisma.leaveRequest.create({
    data: {
      userId: receptionIvan.id,
      startDate: new Date("2026-06-09"),
      endDate: new Date("2026-06-13"),
      type: "HOLIDAY",
      status: "PENDING",
      note: "Vakantie juni",
      hours: 24,
    },
  });
  console.info("✓ Leave requests created");

  // 9. ORT Rules
  await prisma.ortRule.create({
    data: {
      name: "Avondtoeslag",
      description: "Toeslag voor avonduren 18:00-21:00",
      startTime: "18:00",
      endTime: "21:00",
      daysOfWeek: JSON.stringify([1, 2, 3, 4, 5]),
      percentage: 0.25,
      label: "ORT Avond 25%",
      isActive: true,
    },
  });
  await prisma.ortRule.create({
    data: {
      name: "Weekendtoeslag",
      description: "Toeslag voor weekenduren",
      startTime: "00:00",
      endTime: "23:59",
      daysOfWeek: JSON.stringify([0, 6]),
      percentage: 0.5,
      label: "ORT Weekend 50%",
      isActive: true,
    },
  });
  console.info("✓ ORT rules created");

  // 10. Holiday Accrual Rules
  await prisma.holidayAccrualRule.create({
    data: {
      name: "Fulltime (36-40 uur)",
      contractType: "FIXED_FULL_TIME",
      hoursPerYear: 200,
      accrualMethod: "MONTHLY",
      isActive: true,
    },
  });
  await prisma.holidayAccrualRule.create({
    data: {
      name: "Parttime",
      contractType: "FIXED_PART_TIME",
      hoursPerYear: 150,
      accrualMethod: "MONTHLY",
      isActive: true,
    },
  });
  await prisma.holidayAccrualRule.create({
    data: {
      name: "Flexibel parttime",
      contractType: "FLEXIBLE_PART_TIME",
      hoursPerYear: 150,
      accrualMethod: "MONTHLY",
      isActive: true,
    },
  });
  await prisma.holidayAccrualRule.create({
    data: {
      name: "Oproepkracht",
      contractType: "ZERO_HOURS",
      hoursPerYear: 80,
      accrualMethod: "MONTHLY",
      isActive: true,
    },
  });
  console.info("✓ Holiday accrual rules created");

  // 11. App Settings
  await prisma.appSetting.create({ data: { key: "defaultLocationId", value: location.id } });
  await prisma.appSetting.create({ data: { key: "clinicName", value: "Blue Health Amsterdam" } });
  await prisma.appSetting.create({ data: { key: "planningWeekStart", value: "1" } }); // Monday
  console.info("✓ App settings created");

  console.info("✅ Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
