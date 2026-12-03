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
                                      FertilizerScheduleRepository fertilizerRepository,
                                      HarvestRecordRepository harvestRepository,
                                      EquipmentRepository equipmentRepository,
                                      LabourRecordRepository labourRepository,
                                      ResourceUsageRepository resourceUsageRepository,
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

            // Seed farms, fields, allocations, operations, and schedules only if DB has no farms yet
            if (farmRepository.count() == 0) {
                Farm farm1 = new Farm();
                farm1.setName("Green Valley Agro Estate & Research Facility");
                farm1.setLocation("Nashik Agricultural Belt, Maharashtra");
                farm1.setTotalAreaHectares(65.5);
                farm1.setFarmType("Precision Multi-Crop & Orchard Estate");
                farm1.setDescription("Integrated precision farming hub combining automated drip fertigation, high-density horticulture, and satellite soil mapping.");
                farm1.setEstablishedDate(LocalDate.of(2020, 5, 10));
                farm1.setOwner(farmer);
                farm1 = farmRepository.save(farm1);

                Farm farm2 = new Farm();
                farm2.setName("Sunrise Organic Coastal Farm");
                farm2.setLocation("Sindhudurg Agro Belt, Maharashtra");
                farm2.setTotalAreaHectares(38.0);
                farm2.setFarmType("Certified Organic Plantation");
                farm2.setDescription("Organic tropical orchard and grain rotation farm practicing zero-chemical vermicomposting and rainwater harvesting.");
                farm2.setEstablishedDate(LocalDate.of(2022, 1, 20));
                farm2.setOwner(farmer);
                farm2 = farmRepository.save(farm2);

                Field f1 = saveField(fieldRepository, farm1, "Parcel Alpha - Northern Grain Terraces", 22.0, "Alluvial Silt Loam (pH 6.8)", "Automated Linear Move Pivot", 19.9982, 73.7910);
                Field f2 = saveField(fieldRepository, farm1, "Parcel Beta - Precision Tomato Polyhouse", 14.5, "Volcanic Loam with Coco-Peat (pH 6.4)", "Subsurface Venturi Drip Fertigation", 19.9961, 73.7885);
                Field f3 = saveField(fieldRepository, farm1, "Parcel Gamma - Hybrid Maize Basin", 16.0, "Deep Black Cotton Clay (pH 7.2)", "Micro-Sprinkler Grid", 19.9940, 73.7860);
                Field f4 = saveField(fieldRepository, farm2, "South Ridge - Organic Mango Orchard", 20.0, "Lateritic Coastal Red Soil (pH 6.0)", "Gravity Drip System", 16.0232, 73.6841);
                Field f5 = saveField(fieldRepository, farm2, "East Valley - Legume Rotation Field", 12.0, "Sandy Clay Loam (pH 6.7)", "Solar Rain-Gun Sprinkler", 16.0245, 73.6860);

                List<Crop> allCrops = cropRepository.findAll();
                Crop wheat = allCrops.stream().filter(c -> c.getCropName().contains("Wheat")).findFirst().orElse(allCrops.get(0));
                Crop tomato = allCrops.stream().filter(c -> c.getCropName().contains("Tomato")).findFirst().orElse(allCrops.get(1));
                Crop maize = allCrops.stream().filter(c -> c.getCropName().contains("Corn")).findFirst().orElse(allCrops.get(2));
                Crop soy = allCrops.stream().filter(c -> c.getCropName().contains("Soybean")).findFirst().orElse(allCrops.get(3));
                Crop rice = allCrops.stream().filter(c -> c.getCropName().contains("Rice")).findFirst().orElse(allCrops.get(0));

                // Alloc 1: Durum Wheat in Vegetative Growth
                CropAllocation alloc1 = saveAllocation(allocationRepository, f1, wheat, LocalDate.now().minusDays(50), LocalDate.now().minusDays(45), LocalDate.now().plusDays(70), "Rabi High-Yield Season", AllocationStatus.ACTIVE, "Certified seed treated with Trichoderma viride. Seed rate: 100 kg/ha.");
                createLifecycleStep(lifecycleRepository, alloc1, CropLifecycleStage.LAND_PREPARATION, LocalDate.now().minusDays(50), LocalDate.now().minusDays(45), true, "Subsoiling and deep chisel ploughing completed.");
                createLifecycleStep(lifecycleRepository, alloc1, CropLifecycleStage.SOWING, LocalDate.now().minusDays(45), LocalDate.now().minusDays(37), true, "Mechanized seed drill sowing at 5cm depth.");
                createLifecycleStep(lifecycleRepository, alloc1, CropLifecycleStage.GERMINATION, LocalDate.now().minusDays(37), LocalDate.now().minusDays(25), true, "Uniform emergence confirmed at 94% germination rate.");
                createLifecycleStep(lifecycleRepository, alloc1, CropLifecycleStage.VEGETATIVE_GROWTH, LocalDate.now().minusDays(25), LocalDate.now().plusDays(15), false, "Crown root initiation and vigorous tillering phase.");

                // Alloc 2: Cluster Tomato in Flowering Stage
                CropAllocation alloc2 = saveAllocation(allocationRepository, f2, tomato, LocalDate.now().minusDays(38), LocalDate.now().minusDays(35), LocalDate.now().plusDays(40), "Protected Kharif Cultivation", AllocationStatus.ACTIVE, "Raised bed transplanting with silver-black reflective mulch film.");
                createLifecycleStep(lifecycleRepository, alloc2, CropLifecycleStage.LAND_PREPARATION, LocalDate.now().minusDays(38), LocalDate.now().minusDays(35), true, "Solarized bed preparation with enriched compost.");
                createLifecycleStep(lifecycleRepository, alloc2, CropLifecycleStage.SOWING, LocalDate.now().minusDays(35), LocalDate.now().minusDays(28), true, "Healthy 25-day nursery seedlings transplanted.");
                createLifecycleStep(lifecycleRepository, alloc2, CropLifecycleStage.GERMINATION, LocalDate.now().minusDays(28), LocalDate.now().minusDays(18), true, "100% transplant survival observed.");
                createLifecycleStep(lifecycleRepository, alloc2, CropLifecycleStage.VEGETATIVE_GROWTH, LocalDate.now().minusDays(18), LocalDate.now().minusDays(5), true, "Trellising strings anchored. Lateral suckering completed.");
                createLifecycleStep(lifecycleRepository, alloc2, CropLifecycleStage.FLOWERING, LocalDate.now().minusDays(5), LocalDate.now().plusDays(12), false, "First floral trusses blooming profusely. Bee pollinators active.");

                // Alloc 3: Yellow Corn in Fruiting Stage
                CropAllocation alloc3 = saveAllocation(allocationRepository, f3, maize, LocalDate.now().minusDays(65), LocalDate.now().minusDays(60), LocalDate.now().plusDays(45), "Monsoon Grain Cycle", AllocationStatus.ACTIVE, "Pioneer hybrid with high drought recovery index.");
                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.LAND_PREPARATION, LocalDate.now().minusDays(65), LocalDate.now().minusDays(60), true, "Disk harrowing and basal DAP application.");
                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.SOWING, LocalDate.now().minusDays(60), LocalDate.now().minusDays(50), true, "Ridge and furrow pneumatic seeding.");
                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.GERMINATION, LocalDate.now().minusDays(50), LocalDate.now().minusDays(35), true, "Full stand establishment with minimal damping off.");
                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.VEGETATIVE_GROWTH, LocalDate.now().minusDays(35), LocalDate.now().minusDays(15), true, "Knee-high to tasseling phase with urea side-dressing.");
                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.FLOWERING, LocalDate.now().minusDays(15), LocalDate.now().minusDays(4), true, "Synchronized pollen shed and silking completed.");
                createLifecycleStep(lifecycleRepository, alloc3, CropLifecycleStage.FRUITING, LocalDate.now().minusDays(4), LocalDate.now().plusDays(20), false, "Kernel blister to milk stage. Cob elongation measuring 22cm average.");

                // Alloc 4 & 5: Completed Historical Harvests
                CropAllocation alloc4 = saveAllocation(allocationRepository, f5, soy, LocalDate.now().minusDays(120), LocalDate.now().minusDays(115), LocalDate.now().minusDays(10), "Pre-Kharif Cycle", AllocationStatus.COMPLETED, "Successfully harvested for organic seed certification.");
                alloc4.setActualHarvestDate(LocalDate.now().minusDays(8));
                allocationRepository.save(alloc4);
                createLifecycleStep(lifecycleRepository, alloc4, CropLifecycleStage.HARVESTING, LocalDate.now().minusDays(12), LocalDate.now().minusDays(8), true, "Combine harvester operation completed at 13% seed moisture.");

                CropAllocation alloc5 = saveAllocation(allocationRepository, f4, rice, LocalDate.now().minusDays(160), LocalDate.now().minusDays(155), LocalDate.now().minusDays(25), "Early Kharif", AllocationStatus.COMPLETED, "Aromatic Pusa 1121 rice harvest.");
                alloc5.setActualHarvestDate(LocalDate.now().minusDays(22));
                allocationRepository.save(alloc5);
                createLifecycleStep(lifecycleRepository, alloc5, CropLifecycleStage.HARVESTING, LocalDate.now().minusDays(25), LocalDate.now().minusDays(22), true, "Paddy harvested and dried to 12% moisture.");

                // Seed Harvest Records
                saveHarvest(harvestRepository, alloc4, LocalDate.now().minusDays(8), 28400.0, QualityGrade.GRADE_A, "Central Silo Bay #3", 58.50, "Clean yellow seed coat, zero pod-shatter loss, 41% protein.");
                saveHarvest(harvestRepository, alloc5, LocalDate.now().minusDays(22), 19600.0, QualityGrade.GRADE_A, "Warehouse A - Bay 1", 72.00, "Export-grade extra long Basmati lot.");

                // Seed Irrigation Schedules
                saveIrrigation(irrigationRepository, alloc1, LocalDate.now().plusDays(1), 180, 45000.0, "Center Pivot Sprinkler", ScheduleStatus.PENDING, "Critical Crown Root Irrigation (CRI stage).");
                saveIrrigation(irrigationRepository, alloc2, LocalDate.now().plusDays(2), 90, 18500.0, "Automated Pulse Drip", ScheduleStatus.PENDING, "Morning pulse with calcium nitrate enrichment.");
                saveIrrigation(irrigationRepository, alloc3, LocalDate.now().minusDays(2), 120, 32000.0, "Micro-Sprinkler Grid", ScheduleStatus.COMPLETED, "Completed pre-silking moisture boost.");

                // Seed Fertilizer Schedules
                saveFertilizer(fertilizerRepository, alloc1, "Urea (46% N) + Zinc Sulfate", "Nitrogenous", 220.0, "Top Dressing", LocalDate.now().plusDays(2), ScheduleStatus.PENDING, "Apply immediately after CRI irrigation.");
                saveFertilizer(fertilizerRepository, alloc2, "NPK 19:19:19 + Boron", "Water-Soluble NPK", 75.0, "Venturi Drip Fertigation", LocalDate.now().plusDays(1), ScheduleStatus.PENDING, "Maintain EC at 1.8 mS/cm.");
                saveFertilizer(fertilizerRepository, alloc3, "Potassium Nitrate (13:0:45)", "Potash", 150.0, "Side Dressing", LocalDate.now().minusDays(3), ScheduleStatus.COMPLETED, "Applied for cob kernel density.");

                // Seed Farm Activities + Tasks
                FarmActivity act1 = createActivityWithTask(activityRepository, taskRepository, farm1, f1,
                        "Crown Root Pulse Irrigation & Zinc Sulfate Spray",
                        "Deliver balanced CRI moisture along with 0.5% ZnSO4 foliar spray.",
                        ActivityType.IRRIGATION, LocalDate.now().plusDays(1), 1, ActivityStatus.IN_PROGRESS,
                        worker2, "Ensure pivot nozzle pressure holds at 2.4 bar.");

                FarmActivity act2 = createActivityWithTask(activityRepository, taskRepository, farm1, f2,
                        "Bio-Pesticide Spray for Thrips & Whitefly Prevention",
                        "Apply cold-pressed neem oil (10,000 ppm) + Beauveria bassiana in early morning.",
                        ActivityType.PESTICIDE_APPLICATION, LocalDate.now().plusDays(2), 1, ActivityStatus.PENDING,
                        worker1, "Wear protective mist respirator and spray lower foliage surfaces.");

                FarmActivity act3 = createActivityWithTask(activityRepository, taskRepository, farm1, f3,
                        "Secondary Fertigation - Potassium Nitrate (13:0:45)",
                        "Inject soluble potassium through fertigation manifold to boost kernel filling.",
                        ActivityType.FERTILIZATION, LocalDate.now().plusDays(3), 2, ActivityStatus.PENDING,
                        worker2, "Dissolve 50kg bags completely in mix tank before injection.");

                FarmActivity act4 = createActivityWithTask(activityRepository, taskRepository, farm2, f4,
                        "Mango Canopy Pruning & Orchard Basin Weeding",
                        "Thin out water sprouts and criss-cross branches to maximize sunlight.",
                        ActivityType.WEEDING, LocalDate.now().minusDays(1), 2, ActivityStatus.COMPLETED,
                        worker1, "Sterilize pruning shears with 10% sodium hypochlorite between rows.");

                // Seed Resource Usage (real DB records!)
                saveResource(resourceUsageRepository, act1, ResourceType.WATER, 45000.0, "Litres", 0.02, "Canal & borewell blended supply");
                saveResource(resourceUsageRepository, act1, ResourceType.FUEL, 42.0, "Litres", 96.0, "Diesel pump backup runtime");
                saveResource(resourceUsageRepository, act3, ResourceType.FERTILIZER, 225.0, "kg", 48.0, "Water soluble NPK + Potassium Nitrate");
                saveResource(resourceUsageRepository, act2, ResourceType.PESTICIDE, 35.0, "Litres", 420.0, "Neem oil + Beauveria organic formulation");

                // Seed Labour Records
                saveLabour(labourRepository, worker1, act4, LocalDate.now().minusDays(1), 7.5, 220.0, "Completed orchard basin weeding across 20 ha");
                saveLabour(labourRepository, worker2, act1, LocalDate.now(), 4.0, 260.0, "Pivot nozzle calibration & drip filter cleaning");

                // Seed Equipment
                saveEquipment(equipmentRepository, farm1, "John Deere 5050D 4WD Utility Tractor", "Heavy Agricultural Tractor (50 HP)", "JD-5050D-2023", LocalDate.of(2023, 2, 10), "EXCELLENT", true, "Equipped with dual-clutch PTO and GPS guidance.");
                saveEquipment(equipmentRepository, farm1, "Netafim Automated Fertigation Dosing Unit", "Drip Automation & Venturi Injector", "NMC-Pro Venturi 4-Channel", LocalDate.of(2022, 8, 25), "GOOD", true, "Calibrated for pH and EC closed-loop control.");
                saveEquipment(equipmentRepository, farm2, "Aspee Tractor-Mounted Mist Sprayer", "Orchard Air-Blast Sprayer (400L)", "ASPEE-AB400", LocalDate.of(2023, 6, 12), "GOOD", true, "Serviced pressure regulator.");

                // Seed Notifications
                saveNotification(notificationRepository, farmer, "Critical Irrigation Window: CRI Phase", "Durum Wheat on Parcel Alpha requires 45,000 L pulse irrigation tomorrow morning.", NotificationType.IRRIGATION_DUE, false);
                saveNotification(notificationRepository, farmer, "Fertilizer Application Due", "NPK 19:19:19 + Boron scheduled for Cluster Tomato on Parcel Beta tomorrow.", NotificationType.FERTILIZER_DUE, false);
                saveNotification(notificationRepository, worker1, "New Task Assigned: Bio-Pesticide Spray", "Please spray cold-pressed neem oil in Parcel Beta Tomato Polyhouse.", NotificationType.TASK_ASSIGNED, false);
                saveNotification(notificationRepository, worker2, "Active Task: Crown Root Pulse Irrigation", "Ensure pivot nozzle pressure holds at 2.4 bar on Parcel Alpha.", NotificationType.TASK_ASSIGNED, false);
            }
        };
    }

    private Field saveField(FieldRepository repo, Farm farm, String name, double area, String soil, String irr, double lat, double lon) {
        Field f = new Field();
        f.setFarm(farm);
        f.setFieldName(name);
        f.setAreaHectares(area);
        f.setSoilType(soil);
        f.setIrrigationType(irr);
        f.setGpsLatitude(lat);
        f.setGpsLongitude(lon);
        f.setActive(true);
        return repo.save(f);
    }

    private CropAllocation saveAllocation(CropAllocationRepository repo, Field field, Crop crop, LocalDate allocDate, LocalDate sowDate, LocalDate expHarv, String season, AllocationStatus status, String notes) {
        CropAllocation a = new CropAllocation();
        a.setField(field);
        a.setCrop(crop);
        a.setAllocatedDate(allocDate);
        a.setSowingDate(sowDate);
        a.setExpectedHarvestDate(expHarv);
        a.setSeason(season);
        a.setStatus(status);
        a.setNotes(notes);
        return repo.save(a);
    }

    private void createLifecycleStep(CropLifecycleRecordRepository repo, CropAllocation alloc, CropLifecycleStage stage, LocalDate start, LocalDate end, boolean completed, String obs) {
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

    private void saveHarvest(HarvestRecordRepository repo, CropAllocation alloc, LocalDate date, double qty, QualityGrade grade, String loc, double price, String notes) {
        HarvestRecord h = new HarvestRecord();
        h.setCropAllocation(alloc);
        h.setHarvestDate(date);
        h.setQuantityKg(qty);
        h.setQualityGrade(grade);
        h.setStorageLocation(loc);
        h.setMarketPricePerKg(price);
        h.setNotes(notes);
        repo.save(h);
    }

    private void saveIrrigation(IrrigationScheduleRepository repo, CropAllocation alloc, LocalDate date, int mins, double litres, String method, ScheduleStatus status, String notes) {
        IrrigationSchedule s = new IrrigationSchedule();
        s.setCropAllocation(alloc);
        s.setScheduledDate(date);
        s.setDurationMinutes(mins);
        s.setWaterVolumeLitres(litres);
        s.setIrrigationMethod(method);
        s.setStatus(status);
        if (status == ScheduleStatus.COMPLETED) s.setCompletedDate(date);
        s.setNotes(notes);
        repo.save(s);
    }

    private void saveFertilizer(FertilizerScheduleRepository repo, CropAllocation alloc, String name, String type, double kg, String method, LocalDate date, ScheduleStatus status, String notes) {
        FertilizerSchedule f = new FertilizerSchedule();
        f.setCropAllocation(alloc);
        f.setFertilizerName(name);
        f.setFertilizerType(type);
        f.setQuantityKg(kg);
        f.setApplicationMethod(method);
        f.setScheduledDate(date);
        f.setStatus(status);
        if (status == ScheduleStatus.COMPLETED) f.setCompletedDate(date);
        f.setNotes(notes);
        repo.save(f);
    }

    private FarmActivity createActivityWithTask(FarmActivityRepository actRepo, TaskAssignmentRepository taskRepo, Farm farm, Field field, String title, String desc, ActivityType type, LocalDate date, int priority, ActivityStatus status, User worker, String instructions) {
        FarmActivity act = new FarmActivity();
        act.setFarm(farm);
        act.setField(field);
        act.setTitle(title);
        act.setDescription(desc);
        act.setActivityType(type);
        act.setScheduledDate(date);
        act.setPriority(priority);
        act.setStatus(status);
        if (status == ActivityStatus.COMPLETED) act.setCompletedDate(date);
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
        return act;
    }

    private void saveResource(ResourceUsageRepository repo, FarmActivity act, ResourceType type, double qty, String unit, double cost, String notes) {
        ResourceUsage ru = new ResourceUsage();
        ru.setActivity(act);
        ru.setResourceType(type);
        ru.setQuantity(qty);
        ru.setUnit(unit);
        ru.setCostPerUnit(cost);
        ru.setNotes(notes);
        repo.save(ru);
    }

    private void saveLabour(LabourRecordRepository repo, User worker, FarmActivity act, LocalDate date, double hrs, double rate, String notes) {
        LabourRecord lr = new LabourRecord();
        lr.setWorker(worker);
        lr.setActivity(act);
        lr.setWorkDate(date);
        lr.setHoursWorked(hrs);
        lr.setWageRatePerHour(rate);
        lr.setNotes(notes);
        repo.save(lr);
    }

    private void saveEquipment(EquipmentRepository repo, Farm farm, String name, String type, String model, LocalDate purchaseDate, String cond, boolean avail, String notes) {
        Equipment e = new Equipment();
        e.setFarm(farm);
        e.setEquipmentName(name);
        e.setEquipmentType(type);
        e.setModelNumber(model);
        e.setPurchaseDate(purchaseDate);
        e.setConditionState(cond);
        e.setAvailable(avail);
        e.setNotes(notes);
        repo.save(e);
    }

    private void saveNotification(NotificationRepository repo, User user, String title, String msg, NotificationType type, boolean read) {
        Notification n = new Notification();
        n.setUser(user);
        n.setTitle(title);
        n.setMessage(msg);
        n.setType(type);
        n.setRead(read);
        repo.save(n);
    }
}
