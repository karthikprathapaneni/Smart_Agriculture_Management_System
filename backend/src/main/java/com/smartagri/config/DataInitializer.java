package com.smartagri.config;

import com.smartagri.entity.*;
import com.smartagri.enums.*;
import com.smartagri.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(UserRepository userRepository,
                                      FarmRepository farmRepository,
                                      FieldRepository fieldRepository,
                                      CropRepository cropRepository,
                                      CropAllocationRepository allocationRepository,
                                      CropLifecycleRecordRepository lifecycleRepository,
                                      FarmActivityRepository activityRepository,
                                      TaskAssignmentRepository taskRepository,
                                      IrrigationScheduleRepository irrigationRepository,
                                      HarvestRecordRepository harvestRepository,
                                      EquipmentRepository equipmentRepository,
                                      NotificationRepository notificationRepository,
                                      PasswordEncoder passwordEncoder) {
        return args -> {
            // Seed Admin User
            if (!userRepository.existsByEmail("admin@smartagri.com")) {
                userRepository.save(new User(
                        "Dr. Rameshwar Rao (Director of Ag Operations)",
                        "admin@smartagri.com",
                        passwordEncoder.encode("Admin@123"),
                        "+919876543210",
                        UserRole.ADMIN
                ));
            }

            // Seed Demo Farmer
            User farmer = userRepository.findByEmail("farmer@smartagri.com").orElse(null);
            if (farmer == null) {
                farmer = userRepository.save(new User(
                        "Rajesh V. Patel (Lead Agronomist)",
                        "farmer@smartagri.com",
                        passwordEncoder.encode("Farmer@123"),
                        "+919876543211",
                        UserRole.FARMER
                ));
            }

            // Seed Demo Workers
            User worker1 = userRepository.findByEmail("worker@smartagri.com").orElse(null);
            if (worker1 == null) {
                worker1 = userRepository.save(new User(
                        "Suresh Kumar (Field Operator)",
                        "worker@smartagri.com",
                        passwordEncoder.encode("Worker@123"),
                        "+919876543212",
                        UserRole.FARM_WORKER
                ));
            }

            User worker2 = userRepository.findByEmail("worker2@smartagri.com").orElse(null);
            if (worker2 == null) {
                worker2 = userRepository.save(new User(
                        "Anand Sharma (Irrigation Specialist)",
                        "worker2@smartagri.com",
                        passwordEncoder.encode("Worker@123"),
                        "+919876543213",
                        UserRole.FARM_WORKER
                ));
            }

            // Seed Crop Varieties
            if (cropRepository.count() == 0) {
                cropRepository.saveAll(List.of(
                        new Crop("Durum Wheat", "Sharbati Gold 108", "Cereal", 115, "Premium hard amber durum grain with superior milling index."),
                        new Crop("Basmati Rice", "Pusa 1121 Extra Long", "Cereal", 140, "Geographical indication aromatic variety with high export value."),
                        new Crop("Cluster Tomato", "Pusa Ruby Hybrid-3", "Vegetable", 75, "High-density indeterminant tomato with thick pericarp for shipping."),
                        new Crop("Bt Cotton", "Bollgard-II RCH-659", "Cash Crop", 165, "Pest-tolerant high-staple length commercial cotton hybrid."),
                        new Crop("Yellow Corn", "Pioneer P3396 Hybrid", "Cereal", 105, "Drought-hardy dual-purpose grain and silage forage crop."),
                        new Crop("Organic Soybean", "JS-9560 Early Seed", "Pulse/Oilseed", 92, "High-protein nodulating nitrogen-fixing legume."),
                        new Crop("Alphonso Mango", "Ratnagiri Clone A1", "Horticulture", 365, "High-yield commercial orchard mango with dense canopy."),
                        new Crop("Bell Pepper", "Indra F1 Sweet Capsicum", "Vegetable", 85, "Protected greenhouse high-value sweet colored pepper.")
                ));
            }

            // Clean & reseed rich demonstration farms if needed
            if (farmRepository.count() < 2) {
                farmRepository.deleteAll();

                // Farm 1: Main Estate
                Farm farm1 = new Farm();
                farm1.setName("Green Valley Agro Estate & Research Facility");
                farm1.setLocation("Nashik Agricultural Belt, Maharashtra (Lat: 19.9975° N, 73.7898° E)");
                farm1.setTotalAreaHectares(65.5);
                farm1.setFarmType("Precision Multi-Crop & Orchard Estate");
                farm1.setDescription("Integrated precision farming hub combining automated drip fertigation, high-density horticulture, and satellite soil mapping.");
                farm1.setEstablishedDate(LocalDate.of(2020, 5, 10));
                farm1.setOwner(farmer);
                farm1 = farmRepository.save(farm1);

                // Farm 2: Secondary Coastal Estate
                Farm farm2 = new Farm();
                farm2.setName("Sunrise Organic Coastal Farm");
                farm2.setLocation("Sindhudurg Agro Belt, Maharashtra (Lat: 16.0232° N, 73.6841° E)");
                farm2.setTotalAreaHectares(38.0);
                farm2.setFarmType("Certified Organic Plantation");
                farm2.setDescription("Organic tropical orchard and grain rotation farm practicing zero-chemical vermicomposting and rainwater harvesting.");
                farm2.setEstablishedDate(LocalDate.of(2022, 1, 20));
                farm2.setOwner(farmer);
                farm2 = farmRepository.save(farm2);

                // Fields for Farm 1
                Field f1 = new Field();
                f1.setFarm(farm1);
                f1.setFieldName("Parcel Alpha - Northern Grain Terraces");
                f1.setAreaHectares(22.0);
                f1.setSoilType("Alluvial Silt Loam (pH 6.8)");
                f1.setIrrigationType("Automated Linear Move Pivot");
                f1.setGpsLatitude(19.9982);
                f1.setGpsLongitude(73.7910);
                f1.setActive(true);
                f1 = fieldRepository.save(f1);

                Field f2 = new Field();
                f2.setFarm(farm1);
                f2.setFieldName("Parcel Beta - Precision Tomato Polyhouse");
                f2.setAreaHectares(14.5);
                f2.setSoilType("Volcanic Loam with Coco-Peat (pH 6.4)");
                f2.setIrrigationType("Subsurface Venturi Drip Fertigation");
                f2.setGpsLatitude(19.9961);
                f2.setGpsLongitude(73.7885);
                f2.setActive(true);
                f2 = fieldRepository.save(f2);

                Field f3 = new Field();
                f3.setFarm(farm1);
                f3.setFieldName("Parcel Gamma - Hybrid Maize Basin");
                f3.setAreaHectares(16.0);
                f3.setSoilType("Deep Black Cotton Clay (pH 7.2)");
                f3.setIrrigationType("Micro-Sprinkler Grid");
                f3.setGpsLatitude(19.9940);
                f3.setGpsLongitude(73.7860);
                f3.setActive(true);
                f3 = fieldRepository.save(f3);

                // Fields for Farm 2
                Field f4 = new Field();
                f4.setFarm(farm2);
                f4.setFieldName("South Ridge - Organic Mango Orchard");
                f4.setAreaHectares(20.0);
                f4.setSoilType("Lateritic Coastal Red Soil (pH 6.0)");
                f4.setIrrigationType("Gravity Drip System");
                f4.setActive(true);
                f4 = fieldRepository.save(f4);

                Field f5 = new Field();
                f5.setFarm(farm2);
                f5.setFieldName("East Valley - Legume Rotation Field");
                f5.setAreaHectares(12.0);
                f5.setSoilType("Sandy Clay Loam (pH 6.7)");
                f5.setIrrigationType("Solar Rain-Gun Sprinkler");
                f5.setActive(true);
                f5 = fieldRepository.save(f5);

                // Crop Allocations
                List<Crop> allCrops = cropRepository.findAll();
                Crop wheat = allCrops.stream().filter(c -> c.getCropName().contains("Wheat")).findFirst().orElse(allCrops.get(0));
                Crop tomato = allCrops.stream().filter(c -> c.getCropName().contains("Tomato")).findFirst().orElse(allCrops.get(1));
                Crop maize = allCrops.stream().filter(c -> c.getCropName().contains("Corn")).findFirst().orElse(allCrops.get(2));
                Crop soy = allCrops.stream().filter(c -> c.getCropName().contains("Soybean")).findFirst().orElse(allCrops.get(3));

                // Alloc 1: Durum Wheat in Vegetative Growth
                CropAllocation alloc1 = new CropAllocation();
                alloc1.setField(f1);
                alloc1.setCrop(wheat);
                alloc1.setAllocatedDate(LocalDate.now().minusDays(50));
                alloc1.setSowingDate(LocalDate.now().minusDays(45));
                alloc1.setExpectedHarvestDate(LocalDate.now().plusDays(70));
                alloc1.setSeason("Rabi High-Yield Season");
                alloc1.setStatus(AllocationStatus.ACTIVE);
                alloc1.setNotes("Certified seed treated with Trichoderma viride. Seed rate: 100 kg/ha.");
                alloc1 = allocationRepository.save(alloc1);

                createLifecycleStep(lifecycleRepository, alloc1, CropLifecycleStage.LAND_PREPARATION, LocalDate.now().minusDays(50), LocalDate.now().minusDays(45), true, "Subsoiling and deep chisel ploughing completed. Laser land levelling performed.");
                createLifecycleStep(lifecycleRepository, alloc1, CropLifecycleStage.SOWING, LocalDate.now().minusDays(45), LocalDate.now().minusDays(37), true, "Mechanized seed drill sowing at 5cm depth with 20cm row spacing.");
                createLifecycleStep(lifecycleRepository, alloc1, CropLifecycleStage.GERMINATION, LocalDate.now().minusDays(37), LocalDate.now().minusDays(25), true, "Uniform emergence confirmed at 94% germination rate across all transects.");
                createLifecycleStep(lifecycleRepository, alloc1, CropLifecycleStage.VEGETATIVE_GROWTH, LocalDate.now().minusDays(25), LocalDate.now().plusDays(15), false, "Crown root initiation and vigorous tillering phase. Average 6.2 tillers per plant.");

                // Alloc 2: Cluster Tomato in Flowering Stage
                CropAllocation alloc2 = new CropAllocation();
                alloc2.setField(f2);
                alloc2.setCrop(tomato);
                alloc2.setAllocatedDate(LocalDate.now().minusDays(38));
                alloc2.setSowingDate(LocalDate.now().minusDays(35));
                alloc2.setExpectedHarvestDate(LocalDate.now().plusDays(40));
                alloc2.setSeason("Protected Kharif Cultivation");
                alloc2.setStatus(AllocationStatus.ACTIVE);
                alloc2.setNotes("Raised bed transplanting with silver-black reflective mulch film.");
                alloc2 = allocationRepository.save(alloc2);

                createLifecycleStep(lifecycleRepository, alloc2, CropLifecycleStage.LAND_PREPARATION, LocalDate.now().minusDays(38), LocalDate.now().minusDays(35), true, "Solarized bed preparation with 25 tons/ha enriched compost.");
                createLifecycleStep(lifecycleRepository, alloc2, CropLifecycleStage.SOWING, LocalDate.now().minusDays(35), LocalDate.now().minusDays(28), true, "Healthy 25-day nursery seedlings transplanted in zigzag pattern.");
                createLifecycleStep(lifecycleRepository, alloc2, CropLifecycleStage.GERMINATION, LocalDate.now().minusDays(28), LocalDate.now().minusDays(18), true, "100% transplant survival observed after root dip inoculation.");
                createLifecycleStep(lifecycleRepository, alloc2, CropLifecycleStage.VEGETATIVE_GROWTH, LocalDate.now().minusDays(18), LocalDate.now().minusDays(5), true, "Trellising strings anchored. Lateral suckering pruning completed.");
                createLifecycleStep(lifecycleRepository, alloc2, CropLifecycleStage.FLOWERING, LocalDate.now().minusDays(5), LocalDate.now().plusDays(12), false, "First floral trusses blooming profusely. Bee pollinators active.");

                // Alloc 3: Yellow Corn in Fruiting Stage
                CropAllocation alloc3 = new CropAllocation();
                alloc3.setField(f3);
                alloc3.setCrop(maize);
                alloc3.setAllocatedDate(LocalDate.now().minusDays(65));
                alloc3.setSowingDate(LocalDate.now().minusDays(60));
                alloc3.setExpectedHarvestDate(LocalDate.now().plusDays(45));
                alloc3.setSeason("Monsoon Grain Cycle");
                alloc3.setStatus(AllocationStatus.ACTIVE);
                alloc3.setNotes("Pioneer hybrid with high drought recovery index.");
                alloc3 = allocationRepository.save(alloc3);

                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.LAND_PREPARATION, LocalDate.now().minusDays(65), LocalDate.now().minusDays(60), true, "Disk harrowing and basal DAP application.");
                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.SOWING, LocalDate.now().minusDays(60), LocalDate.now().minusDays(50), true, "Ridge and furrow pneumatic seeding.");
                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.GERMINATION, LocalDate.now().minusDays(50), LocalDate.now().minusDays(35), true, "Full stand establishment with minimal damping off.");
                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.VEGETATIVE_GROWTH, LocalDate.now().minusDays(35), LocalDate.now().minusDays(15), true, "Knee-high to tasseling phase with urea side-dressing.");
                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.FLOWERING, LocalDate.now().minusDays(15), LocalDate.now().minusDays(4), true, "Synchronized pollen shed and silking completed.");
                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.FRUITING, LocalDate.now().minusDays(4), LocalDate.now().plusDays(20), false, "Kernel blister to milk stage. Cob elongation measuring 22cm average.");

                // Alloc 4: Historical Completed Soybean Allocation with Harvest Yield
                CropAllocation alloc4 = new CropAllocation();
                alloc4.setField(f5);
                alloc4.setCrop(soy);
                alloc4.setAllocatedDate(LocalDate.now().minusDays(120));
                alloc4.setSowingDate(LocalDate.now().minusDays(115));
                alloc4.setExpectedHarvestDate(LocalDate.now().minusDays(10));
                alloc4.setActualHarvestDate(LocalDate.now().minusDays(8));
                alloc4.setSeason("Pre-Kharif Cycle");
                alloc4.setStatus(AllocationStatus.COMPLETED);
                alloc4.setNotes("Successfully harvested and bagged for organic seed certification.");
                alloc4 = allocationRepository.save(alloc4);

                createLifecycleStep(lifecycleRepository, alloc4, CropLifecycleStage.HARVESTING, LocalDate.now().minusDays(12), LocalDate.now().minusDays(8), true, "Combine harvester operation completed at 13% seed moisture.");

                // Seed Harvest Record
                HarvestRecord h1 = new HarvestRecord();
                h1.setCropAllocation(alloc4);
                h1.setHarvestDate(LocalDate.now().minusDays(8));
                h1.setQuantityKg(28400.0);
                h1.setQualityGrade(QualityGrade.GRADE_A);
                h1.setStorageLocation("Central Silo Bay #3 - Temperature Controlled");
                h1.setMarketPricePerKg(58.50);
                h1.setNotes("Clean yellow seed coat, zero pod-shatter loss, verified 41% protein content.");
                harvestRepository.save(h1);

                // Seed Irrigation Schedules
                IrrigationSchedule irr1 = new IrrigationSchedule();
                irr1.setCropAllocation(alloc1);
                irr1.setScheduledDate(LocalDate.now().plusDays(1));
                irr1.setDurationMinutes(180);
                irr1.setWaterVolumeLitres(45000.0);
                irr1.setIrrigationMethod("Center Pivot Sprinkler");
                irr1.setStatus(ScheduleStatus.PENDING);
                irr1.setNotes("Critical Crown Root Irrigation (CRI stage) - avoid moisture stress.");
                irrigationRepository.save(irr1);

                IrrigationSchedule irr2 = new IrrigationSchedule();
                irr2.setCropAllocation(alloc2);
                irr2.setScheduledDate(LocalDate.now().plusDays(2));
                irr2.setDurationMinutes(90);
                irr2.setWaterVolumeLitres(18500.0);
                irr2.setIrrigationMethod("Automated Pulse Drip");
                irr2.setStatus(ScheduleStatus.PENDING);
                irr2.setNotes("Scheduled morning pulse with calcium nitrate enrichment.");
                irrigationRepository.save(irr2);

                // Seed Farm Operations & Activities
                createActivityWithTask(activityRepository, taskRepository, farm1, f1,
                        "Crown Root Pulse Irrigation & Zinc Sulfate Spray",
                        "Deliver balanced CRI moisture along with 0.5% ZnSO4 foliar spray to prevent interveinal chlorosis.",
                        ActivityType.IRRIGATION, LocalDate.now().plusDays(1), 1, ActivityStatus.IN_PROGRESS,
                        worker2, "Ensure pivot nozzle pressure holds at 2.4 bar and calibrate flow meter.");

                createActivityWithTask(activityRepository, taskRepository, farm1, f2,
                        "Bio-Pesticide Spray for Thrips & Whitefly Prevention",
                        "Apply cold-pressed neem oil (10,000 ppm) + Beauveria bassiana liquid spore suspension in early morning.",
                        ActivityType.PESTICIDE_APPLICATION, LocalDate.now().plusDays(2), 1, ActivityStatus.PENDING,
                        worker1, "Wear protective mist respirator and spray lower foliage surfaces thoroughly.");

                createActivityWithTask(activityRepository, taskRepository, farm1, f3,
                        "Secondary Fertigation - Potassium Nitrate (13:0:45)",
                        "Inject soluble potassium through fertigation manifold to boost kernel filling density in maize cobs.",
                        ActivityType.FERTILIZATION, LocalDate.now().plusDays(3), 2, ActivityStatus.PENDING,
                        worker2, "Dissolve 50kg bags completely in mix tank before engaging suction injector.");

                createActivityWithTask(activityRepository, taskRepository, farm2, f4,
                        "Mango Canopy Pruning & Orchard Basin Weeding",
                        "Thin out water sprouts and criss-cross branches to maximize sunlight penetration into lower flowering whorls.",
                        ActivityType.WEEDING, LocalDate.now().minusDays(1), 2, ActivityStatus.COMPLETED,
                        worker1, "Sterilize pruning shears with 10% sodium hypochlorite between tree rows.");

                // Seed Equipment
                Equipment eq1 = new Equipment();
                eq1.setFarm(farm1);
                eq1.setEquipmentName("John Deere 5050D 4WD Utility Tractor");
                eq1.setEquipmentType("Heavy Agricultural Tractor (50 HP)");
                eq1.setModelNumber("JD-5050D-2023");
                eq1.setPurchaseDate(LocalDate.of(2023, 2, 10));
                eq1.setConditionState("EXCELLENT");
                eq1.setAvailable(true);
                eq1.setNotes("Equipped with dual-clutch PTO and GPS steering guide.");
                equipmentRepository.save(eq1);

                Equipment eq2 = new Equipment();
                eq2.setFarm(farm1);
                eq2.setEquipmentName("Netafim Automated Fertigation Dosing Unit");
                eq2.setEquipmentType("Drip Automation & Venturi Injector");
                eq2.setModelNumber("NMC-Pro Venturi 4-Channel");
                eq2.setPurchaseDate(LocalDate.of(2022, 8, 25));
                eq2.setConditionState("GOOD");
                eq2.setAvailable(true);
                eq2.setNotes("Calibrated for pH and EC electro-conductivity closed-loop control.");
                equipmentRepository.save(eq2);

                // Seed In-app Notifications
                Notification n1 = new Notification();
                n1.setUser(farmer);
                n1.setTitle("Critical Irrigation Window: CRI Phase");
                n1.setMessage("Durum Wheat on Parcel Alpha requires 45,000 L pulse irrigation tomorrow morning.");
                n1.setType(NotificationType.IRRIGATION_DUE);
                n1.setRead(false);
                notificationRepository.save(n1);

                Notification n2 = new Notification();
                n2.setUser(farmer);
                n2.setTitle("Pest Prevention Scheduled");
                n2.setMessage("Bio-pesticide spray assignment for Parcel Beta assigned to Suresh Kumar for Friday.");
                n2.setType(NotificationType.TASK_ASSIGNED);
                n2.setRead(false);
                notificationRepository.save(n2);
            }
        };
    }

    private void createLifecycleStep(CropLifecycleRecordRepository repo, CropAllocation alloc,
                                     CropLifecycleStage stage, LocalDate start, LocalDate end,
                                     boolean completed, String obs) {
        CropLifecycleRecord r = new CropLifecycleRecord();
        r.setCropAllocation(alloc);
        r.setStage(stage);
        r.setStartDate(start);
        r.setExpectedEndDate(end);
        if (completed) r.setActualEndDate(end);
        r.setCompleted(completed);
        r.setObservations(obs);
        repo.save(r);
    }

    private void createActivityWithTask(FarmActivityRepository actRepo, TaskAssignmentRepository taskRepo,
                                        Farm farm, Field field, String title, String desc,
                                        ActivityType type, LocalDate date, int priority,
                                        ActivityStatus status, User worker, String instructions) {
        FarmActivity act = new FarmActivity();
        act.setFarm(farm);
        act.setField(field);
        act.setTitle(title);
        act.setDescription(desc);
        act.setActivityType(type);
        act.setScheduledDate(date);
        act.setPriority(priority);
        act.setStatus(status);
        if (status == ActivityStatus.COMPLETED) {
            act.setCompletedDate(date);
        }
        act = actRepo.save(act);

        if (worker != null) {
            TaskAssignment task = new TaskAssignment();
            task.setActivity(act);
            task.setWorker(worker);
            task.setAssignedDate(LocalDate.now().minusDays(1));
            task.setInstructions(instructions);
            task.setStatus(status == ActivityStatus.COMPLETED ? TaskStatus.COMPLETED : TaskStatus.IN_PROGRESS);
            if (status == ActivityStatus.COMPLETED) {
                task.setCompletedDate(date);
                task.setWorkerNotes("All tree basins cleared and pruned material mulched.");
            }
            taskRepo.save(task);
        }
    }
}
