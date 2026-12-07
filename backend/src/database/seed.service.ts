import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Lesson } from '../catalog/entities/lesson.entity';
import {
  CourseLevel,
  Product,
  ProductType,
} from '../catalog/entities/product.entity';
import { Review } from '../catalog/entities/review.entity';
import { Enrollment } from '../learning/entities/enrollment.entity';
import { LessonProgress } from '../learning/entities/lesson-progress.entity';
import { User, UserRole } from '../users/user.entity';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Lesson)
    private readonly lessonRepo: Repository<Lesson>,
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
    @InjectRepository(Enrollment)
    private readonly enrollmentRepo: Repository<Enrollment>,
    @InjectRepository(LessonProgress)
    private readonly progressRepo: Repository<LessonProgress>,
  ) {}

  async onModuleInit() {
    if (this.configService.get<string>('AUTO_SEED', 'true') === 'true') {
      await this.seed();
    }
  }

  async seed() {
    const docentePassword = await bcrypt.hash('Vadnals123!', 10);
    let admin = await this.userRepo.findOne({
      where: { email: 'docente@vadnals.com' },
    });
    if (!admin) {
      admin = await this.userRepo.save(
        this.userRepo.create({
          email: 'docente@vadnals.com',
          passwordHash: docentePassword,
          fullName: "Docente Admin · Vadnal's",
          role: UserRole.ADMIN,
          avatarColor: '#8a4b38',
        }),
      );
      this.logger.log("Usuario Docente/Admin creado: docente@vadnals.com");
    }

    const demoPassword = await bcrypt.hash('Dulce123!', 10);
    let student = await this.userRepo.findOne({
      where: { email: 'sofia@vadnals.com' },
    });
    if (!student) {
      student = await this.userRepo.save(
        this.userRepo.create({
          email: 'sofia@vadnals.com',
          passwordHash: demoPassword,
          fullName: 'Sofía Mendoza',
          role: UserRole.USER,
          avatarColor: '#b55264',
        }),
      );
    }

    const existingCount = await this.productRepo.count();
    if (existingCount > 0) {
      // Ensure demo student has sample enrollment even on existing DB
      const sampleCourse = await this.productRepo.findOne({
        where: { slug: 'curso-buttercream-floral-bordes-perfectos' },
      });
      if (sampleCourse) {
        const hasEnrollment = await this.enrollmentRepo.findOne({
          where: { userId: student.id, productId: sampleCourse.id },
        });
        if (!hasEnrollment) {
          await this.enrollmentRepo.save(
            this.enrollmentRepo.create({
              userId: student.id,
              productId: sampleCourse.id,
            }),
          );
        }
      }
      this.logger.log(
        `Base de datos Vadnal's ya inicializada (${existingCount} productos).`,
      );
      return;
    }

    this.logger.log("Sembrando catálogo inicial de Vadnal's...");

    const productsData: Array<
      Partial<Product> & { lessonsData?: Partial<Lesson>[] }
    > = [
      // ==================== INSUMOS Y KITS ====================
      {
        slug: 'kit-decoracion-buttercream-pro',
        title: 'Kit Maestro de Decoración & Espátulas',
        subtitle:
          'Base giratoria metálica, 12 boquillas rusas y de pétalo, mangas reutilizables y espátula angular.',
        description:
          'Todo lo necesario para lograr bordes afilados, flores en crema de mantequilla suiza y acabados lisos de pastelería profesional desde casa. Incluye base giratoria con rodamientos suaves de acero inoxidable y estuche organizador.',
        type: ProductType.SUPPLY,
        category: 'Kits & Utensilios',
        price: 48.0,
        originalPrice: 59.0,
        imageUrl: '/assets/images/supplies-kit.jpg',
        rating: 4.9,
        reviewsCount: 2,
        stock: 28,
        featured: true,
        tags: ['utensilios', 'decoracion', 'boquillas', 'base giratoria', 'kit'],
        dietaryTags: [],
        ingredients: [
          { name: 'Base giratoria de aluminio 30 cm', amount: '1 unidad' },
          { name: 'Boquillas de acero inoxidable', amount: '12 piezas' },
          { name: 'Espátula angular + alisador', amount: '2 piezas' },
          { name: 'Mangas pasteleras de algodón', amount: '3 unidades' },
        ],
      },
      {
        slug: 'chocolate-belga-cobertura-70',
        title: 'Cobertura de Chocolate Belga 70% Cacao (1 kg)',
        subtitle:
          'Gotas de chocolate de origen único ideales para ganache, glaseado espejo y templado.',
        description:
          'Chocolate cobertura profesional con notas de cacao tostado, frutos rojos y fluidez media perfecta para bañar entremets, elaborar mousses sedosas y decoraciones crujientes.',
        type: ProductType.SUPPLY,
        category: 'Ingredientes',
        price: 26.5,
        originalPrice: null,
        imageUrl: '/assets/images/course-chocolate.jpg',
        rating: 4.95,
        reviewsCount: 1,
        stock: 42,
        featured: false,
        tags: ['chocolate', 'cacao', 'ganache', 'templado', 'ingrediente'],
        dietaryTags: ['Sin gluten', 'Vegano'],
        ingredients: [
          { name: 'Pasta de cacao de origen único', amount: '70%' },
          { name: 'Manteca de cacao pura', amount: 'Fluidez 3 gotas' },
          { name: 'Vainilla natural de Madagascar', amount: 'Infusión suave' },
        ],
      },
      {
        slug: 'pack-vainilla-pistacho-harina-almendra',
        title: 'Pack Repostería Francesa (Almendra + Vainilla + Pistacho)',
        subtitle:
          'Harina de almendra extrafina blanqueada, 4 vainas de Madagascar y pasta pura de pistacho.',
        description:
          'Selección curada para lograr macarons lisos con pie perfecto, financier aromáticos y cremas de pistacho de color natural sin colorantes artificiales.',
        type: ProductType.SUPPLY,
        category: 'Ingredientes',
        price: 34.0,
        originalPrice: 39.5,
        imageUrl: '/assets/images/course-macarons.jpg',
        rating: 4.88,
        reviewsCount: 1,
        stock: 35,
        featured: false,
        tags: ['macarons', 'almendra', 'vainilla', 'pistacho', 'francesa'],
        dietaryTags: ['Sin gluten', 'Vegano'],
        ingredients: [
          { name: 'Harina de almendra extrafina', amount: '500 g' },
          { name: 'Vainas de vainilla Bourbon', amount: '4 vainas' },
          { name: 'Pasta pura de pistacho verde', amount: '150 g' },
        ],
      },
      {
        slug: 'moldes-altos-bizcocho-set-3',
        title: 'Set de 3 Moldes Altos Desmontables (15, 18 y 20 cm)',
        subtitle:
          'Aluminio anodizado de cocción pareja para bizcochos altos y tortas de capas.',
        description:
          'Diseñados para distribuir el calor uniformemente y evitar bordes resecos o cúpulas exageradas. Base removible de fácil desmolde para tortas de pisos y layer cakes.',
        type: ProductType.SUPPLY,
        category: 'Kits & Utensilios',
        price: 42.0,
        originalPrice: null,
        imageUrl: '/assets/images/supplies-kit.jpg',
        rating: 4.85,
        reviewsCount: 1,
        stock: 19,
        featured: false,
        tags: ['moldes', 'horneado', 'layer cake', 'utensilios'],
        dietaryTags: [],
        ingredients: [
          { name: 'Molde alto 15 × 10 cm', amount: '1 unidad' },
          { name: 'Molde alto 18 × 10 cm', amount: '1 unidad' },
          { name: 'Molde alto 20 × 10 cm', amount: '1 unidad' },
        ],
      },

      // ==================== CURSOS INTERACTIVOS ====================
      {
        slug: 'curso-buttercream-floral-bordes-perfectos',
        title: 'Arte en Buttercream Suizo y Flores con Espátula',
        subtitle:
          'Domina bizcochos húmedos, crema de mantequilla sedosa, bordes afilados y flores pintadas a mano.',
        description:
          'Un recorrido paso a paso desde el horneado de un bizcocho de vainilla y frambuesa estable hasta el armado de capas altas, alisado profesional sin burbujas y composición botánica con paleta y boquillas.',
        type: ProductType.COURSE,
        category: 'Decoración',
        price: 59.0,
        originalPrice: 79.0,
        imageUrl: '/assets/images/course-buttercream.jpg',
        rating: 4.96,
        reviewsCount: 2,
        stock: 999,
        featured: true,
        level: CourseLevel.BEGINNER,
        durationMinutes: 165,
        instructorName: 'Chef Valentina Morales',
        tags: ['buttercream', 'decoracion', 'flores', 'layer cake', 'principiantes'],
        dietaryTags: ['Apto vegetariano'],
        ingredients: [
          { name: 'Harina de trigo pastelera', amount: '320 g' },
          { name: 'Mantequilla sin sal a temperatura ambiente', amount: '450 g' },
          { name: 'Claras de huevo frescas', amount: '180 g' },
          { name: 'Azúcar blanca fina', amount: '340 g' },
          { name: 'Frambuesas frescas para compota', amount: '200 g' },
          { name: 'Extracto o pasta de vainilla', amount: '2 cditas' },
        ],
        recommendedSupplySlugs: [
          'kit-decoracion-buttercream-pro',
          'moldes-altos-bizcocho-set-3',
        ],
        lessonsData: [
          {
            orderIndex: 1,
            title: 'Bizcocho de Vainilla de Miga Terciopelo',
            summary:
              'Método cremoso inverso para lograr capas niveladas, húmedas y firmes para apilar.',
            content:
              'Precalienta el horno a 170 °C con calor arriba y abajo sin ventilador. Tamiza la harina con el polvo de hornear y la sal. Bate la mantequilla pomada junto con el azúcar hasta duplicar volumen y aclarar el color. Incorpora los huevos uno a uno y alterna secos con buttermilk en tres tiempos. Divide exactamente en 3 moldes de 18 cm engrasados y con papel manteca en la base.',
            durationMinutes: 35,
            bakingTimerMinutes: 28,
            videoPreviewLabel: 'Clase 01 · Horneado estable (35 min)',
            checklist: [
              'Precalentar horno a 170 °C y forrar 3 moldes de 18 cm',
              'Pesar ingredientes a temperatura ambiente (20-22 °C)',
              'Cremar mantequilla y azúcar durante 5 minutos',
              'Hornear 28 min hasta que el centro rebote al tacto',
              'Enfriar 10 min en molde y luego sobre rejilla',
            ],
            chefTip:
              'Envuelve los bizcochos tibios (no calientes) en film y refrigera 2 horas: así cortarás y rellenarás sin migas sueltas.',
          },
          {
            orderIndex: 2,
            title: 'Compota de Frambuesa y Almíbar Ligero',
            summary:
              'Equilibrio de acidez para cortar el dulzor de la crema y conservar humedad por 4 días.',
            content:
              'Lleva a fuego medio las frambuesas con 50 g de azúcar y jugo de medio limón. Cocina 8 minutos aplastando suavemente hasta textura brillante. Disuelve 1 cdita de maicena en agua fría y cocina 1 minuto extra para estabilizar el relleno y evitar que se deslice entre capas.',
            durationMinutes: 25,
            bakingTimerMinutes: 10,
            videoPreviewLabel: 'Clase 02 · Rellenos estables (25 min)',
            checklist: [
              'Cocinar frambuesas, azúcar y limón a fuego medio',
              'Espesar ligeramente con almidón de maíz',
              'Enfriar completamente a 4 °C antes de rellenar',
              'Preparar almíbar 1:1 con ralladura de limón',
            ],
            chefTip:
              'Usa siempre un anillo de contención de buttercream en el borde del bizcocho antes de colocar la compota en el centro.',
          },
          {
            orderIndex: 3,
            title: 'Buttercream Suizo Sedoso Sin Burbujas',
            summary:
              'Cocción exacta a 70 °C al baño María y batido con pala para una crema espejo.',
            content:
              'Calienta claras y azúcar al baño María removiendo constantemente hasta disolver todos los cristales (70 °C). Pasa al bol de la batidora y bate con varillas a velocidad media-alta hasta obtener un merengue brillante y frío al tacto. Añade la mantequilla en cubos poco a poco. Cambia a accesorio pala y bate 4 minutos a velocidad mínima para eliminar el aire.',
            durationMinutes: 45,
            bakingTimerMinutes: 12,
            videoPreviewLabel: 'Clase 03 · Crema de mantequilla suiza (45 min)',
            checklist: [
              'Limpiar el bol con gotas de vinagre para eliminar grasa',
              'Disolver azúcar en claras a 70 °C sin cuajar',
              'Enfriar merengue hasta temperatura ambiente',
              'Emulsionar mantequilla en cubos a 18 °C',
              'Alisar 4 minutos con accesorio pala a velocidad 1',
            ],
            chefTip:
              'Si la crema parece cortada al añadir la mantequilla, ¡no la descartes! Sigue batiendo 3 minutos o entibia brevemente el exterior del bol.',
          },
          {
            orderIndex: 4,
            title: 'Alisado de Bordes Afilados y Flores con Espátula',
            summary:
              'Capa recogemigas, enfriado estratégico y composición floral en tonos pastel.',
            content:
              'Aplica una capa muy delgada recogemigas y refrigera 20 minutos. Cubre con una capa generosa usando manga pastelera, gira la base con movimiento continuo manteniendo la rasqueta a 45°. Teñimos pequeñas porciones en rosa empolvado, crema y verde salvia para crear pétalos en relieve con espátula pequeña.',
            durationMinutes: 60,
            bakingTimerMinutes: 20,
            videoPreviewLabel: 'Clase 04 · Acabado botánico profesional (60 min)',
            checklist: [
              'Aplicar capa recogemigas y refrigerar 20 minutos',
              'Alisar paredes con rasqueta metálica tibia',
              'Teñir paleta de 3 tonos suaves con colorante en gel',
              'Esculpir pétalos y hojas con espátula de punta fina',
              'Terminar con perlas o frambuesas frescas',
            ],
            chefTip:
              'Templa la rasqueta metálica en agua caliente y sécala bien antes de la última pasada para lograr un acabado tipo porcelana.',
          },
        ],
      },
      {
        slug: 'curso-alta-chocolateria-entremets',
        title: 'Alta Chocolatería: Entremets y Glaseado Espejo',
        subtitle:
          'Mousse de chocolate 70%, crocante de avellana, bizcocho dacquoise y glaseado brillante sin burbujas.',
        description:
          'Aprende la arquitectura de las tortas modernas de vitrina europea. Combinaremos cuatro texturas contrastantes congeladas en molde y cubiertas con un glaseado espejo impecable a 32 °C.',
        type: ProductType.COURSE,
        category: 'Chocolate',
        price: 74.0,
        originalPrice: 92.0,
        imageUrl: '/assets/images/course-chocolate.jpg',
        rating: 4.98,
        reviewsCount: 2,
        stock: 999,
        featured: true,
        level: CourseLevel.ADVANCED,
        durationMinutes: 210,
        instructorName: 'Chef Martín Delacroix',
        tags: ['chocolate', 'glaseado espejo', 'entremet', 'mousse', 'avanzado'],
        dietaryTags: ['Sin gluten'],
        ingredients: [
          { name: 'Chocolate cobertura 70% cacao', amount: '400 g' },
          { name: 'Crema de leche 35% materia grasa', amount: '500 ml' },
          { name: 'Avellanas tostadas para praliné', amount: '150 g' },
          { name: 'Gelatina en polvo 200 bloom', amount: '14 g' },
          { name: 'Glucosa líquida', amount: '150 g' },
        ],
        recommendedSupplySlugs: [
          'chocolate-belga-cobertura-70',
          'kit-decoracion-buttercream-pro',
        ],
        lessonsData: [
          {
            orderIndex: 1,
            title: 'Dacquoise de Avellana y Crocante Feuilletine',
            summary:
              'Base ligera naturalmente libre de gluten con capa crujiente resistente a la humedad.',
            content:
              'Monta claras con azúcar a punto pico suave e incorpora polvo de avellana tostada y azúcar glas con movimientos envolventes. Hornea a 175 °C por 16 minutos. Mezcla praliné de avellanas con chocolate fundido y crocante para extender una capa fina de 3 mm sobre el bizcocho frío.',
            durationMinutes: 45,
            bakingTimerMinutes: 16,
            videoPreviewLabel: 'Clase 01 · Base y crocante (45 min)',
            checklist: [
              'Tostar avellanas 10 min a 160 °C y moler finamente',
              'Hornear disco dacquoise de 16 cm por 16 minutos',
              'Fundir chocolate con praliné y unir al crocante',
              'Congelar base armada durante 30 minutos',
            ],
            chefTip:
              'El chocolate en el crocante impermeabiliza las láminas crujientes para que nunca se ablanden al descongelar el entremet.',
          },
          {
            orderIndex: 2,
            title: 'Mousse Aireada de Chocolate 70% con Crema Inglesa',
            summary:
              'Emulsión brillante y ligera que mantiene cortes limpios al servir.',
            content:
              'Prepara una crema inglesa a 82 °C, vierte en tres tandas sobre el chocolate picado formando un núcleo elástico y brillante. Cuando la ganache baje a 38 °C, incorpora crema semi-montada en dos tiempos para preservar el aire.',
            durationMinutes: 55,
            bakingTimerMinutes: 15,
            videoPreviewLabel: 'Clase 02 · Emulsión de mousse (55 min)',
            checklist: [
              'Cocinar crema inglesa exactamente a 82 °C',
              'Emulsionar con chocolate 70% con batidora de mano',
              'Semi-montar crema fría (punto yogur espeso)',
              'Armar entremet invertido y congelar 6 horas',
            ],
            chefTip:
              'Vigila la temperatura: si la ganache está por debajo de 32 °C al mezclar la crema, la mousse se granulará.',
          },
          {
            orderIndex: 3,
            title: 'Glaseado Espejo de Cacao y Decoración en Oro',
            summary:
              'Temperatura de baño exacta, reposo nocturno y espirales de chocolate templado.',
            content:
              'Hierve agua, azúcar y glucosa a 103 °C, vierte sobre leche condensada, gelatina hidratada y chocolate negro. Emulsiona con mixer inclinado sin meter aire y reposa 12 horas en nevera. Calienta y usa exactamente entre 31 y 33 °C sobre la torta ultracongelada.',
            durationMinutes: 60,
            bakingTimerMinutes: 12,
            videoPreviewLabel: 'Clase 03 · Baño espejo perfecto (60 min)',
            checklist: [
              'Llevar almíbar a 103 °C exactos',
              'Emulsionar sin introducir burbujas y colar fino',
              'Atenerse a 32 °C antes de bañar el entremet congelado',
              'Decorar con rulos de chocolate y lámina de oro',
            ],
            chefTip:
              'Coloca siempre la torta congelada sobre un vaso elevado dentro de una bandeja limpia para recuperar el glaseado sobrante.',
          },
        ],
      },
      {
        slug: 'curso-macarons-y-pasteles-franceses',
        title: 'Macarons Perfectos y Pequeña Pastelería Francesa',
        subtitle:
          'Merengue italiano infalible, macaronage exacto, choux au craquelin y ganaches montadas.',
        description:
          'Pierde el miedo a los macarons para siempre. Analizamos la humedad, el punto cinta del macaronage, la temperatura real de tu horno y tres rellenos estrella: frambuesa, pistacho y vainilla Bourbon.',
        type: ProductType.COURSE,
        category: 'Pastelería Francesa',
        price: 54.0,
        originalPrice: 68.0,
        imageUrl: '/assets/images/course-macarons.jpg',
        rating: 4.92,
        reviewsCount: 1,
        stock: 999,
        featured: true,
        level: CourseLevel.INTERMEDIATE,
        durationMinutes: 150,
        instructorName: 'Chef Camille Laurent',
        tags: ['macarons', 'francesa', 'merengue', 'pistacho', 'choux'],
        dietaryTags: ['Sin gluten'],
        ingredients: [
          { name: 'Harina de almendra extrafina', amount: '200 g' },
          { name: 'Azúcar glas', amount: '200 g' },
          { name: 'Claras envejecidas', amount: '150 g' },
          { name: 'Pasta pura de pistacho', amount: '60 g' },
          { name: 'Vaina de vainilla', amount: '1 unidad' },
        ],
        recommendedSupplySlugs: [
          'pack-vainilla-pistacho-harina-almendra',
          'kit-decoracion-buttercream-pro',
        ],
        lessonsData: [
          {
            orderIndex: 1,
            title: 'TPT de Almendra y Merengue Italiano Estable',
            summary:
              'Preparación del tant-pour-tant y almíbar a 118 °C para merengue brillante.',
            content:
              'Procesa y tamiza harina de almendra y azúcar glas dos veces. Mezcla con la primera mitad de claras para formar una pasta densa. Cocina azúcar y agua a 118 °C y vierte en hilo fino sobre claras espumosas hasta lograr un merengue tibio y sedoso.',
            durationMinutes: 45,
            bakingTimerMinutes: 14,
            videoPreviewLabel: 'Clase 01 · Base TPT y merengue (45 min)',
            checklist: [
              'Tamizar almendra y azúcar glas dos veces',
              'Llevar almíbar a 118 °C con termómetro',
              'Batir merengue hasta pico de pájaro firme',
            ],
            chefTip:
              'Usa colorantes en polvo liposolubles o en gel muy concentrado para no alterar la hidratación de la masa.',
          },
          {
            orderIndex: 2,
            title: 'Punto Macaronage, Escudillado y Horneado',
            summary:
              'Cómo reconocer el flujo en cinta y conseguir pies parejos sin conchas huecas.',
            content:
              'Integra el merengue en tres tiempos aplastando contra las paredes del bol hasta que la masa caiga formando un lazo continuo que se funde en 15 segundos. Escudilla círculos de 3.5 cm, golpea la bandeja y hornea a 145 °C durante 14 minutos.',
            durationMinutes: 50,
            bakingTimerMinutes: 14,
            videoPreviewLabel: 'Clase 02 · Macaronage y horno (50 min)',
            checklist: [
              'Verificar caída en cinta continua (test del 8)',
              'Golpear bandeja 3 veces para liberar burbujas',
              'Hornear 14 minutos a 145 °C y enfriar antes de despegar',
            ],
            chefTip:
              'Los macarons alcanzan su mejor textura 24 horas después de rellenos en refrigeración (maduración).',
          },
          {
            orderIndex: 3,
            title: 'Ganache Montada de Pistacho y Vainilla',
            summary:
              'Rellenos aireados con bajo dulzor que resaltan el aroma natural de los ingredientes.',
            content:
              'Infusiona la vaina de vainilla en nata caliente, vierte sobre chocolate blanco y pasta de pistacho, emulsiona y añade el resto de nata fría. Reposa 6 horas y monta justo antes de rellenar tus macarons y choux.',
            durationMinutes: 55,
            bakingTimerMinutes: 8,
            videoPreviewLabel: 'Clase 03 · Ganaches montadas (55 min)',
            checklist: [
              'Infusionar vainilla 15 minutos en nata caliente',
              'Emulsionar con chocolate blanco y pistacho',
              'Reposar mínimo 6 horas a 4 °C antes de montar',
            ],
            chefTip:
              'Bate la ganache montada a velocidad media y detente apenas marque surcos suaves para evitar cortarla.',
          },
        ],
      },
      {
        slug: 'curso-pasteleria-vegana-sin-gluten',
        title: 'Pastelería Botánica: Tortas Veganas & Sin Gluten',
        subtitle:
          'Bizcochos esponjosos sin huevo ni lácteos, ganache sedosa de cacao y cremas vegetales estables.',
        description:
          'Descubre la química detrás de las sustituciones vegetales: cómo usar leche de avena, linaza, aceite de coco desodorizado y harinas sin gluten para hornear pasteles que conquistan a cualquier paladar.',
        type: ProductType.COURSE,
        category: 'Pastelería Saludable',
        price: 49.0,
        originalPrice: null,
        imageUrl: '/assets/images/cake-vegan-berry.jpg',
        rating: 4.9,
        reviewsCount: 1,
        stock: 999,
        featured: false,
        level: CourseLevel.BEGINNER,
        durationMinutes: 130,
        instructorName: 'Chef Valentina Morales',
        tags: ['vegano', 'sin gluten', 'saludable', 'cacao', 'frutos rojos'],
        dietaryTags: ['Vegano', 'Sin gluten', 'Sin lácteos'],
        ingredients: [
          { name: 'Harina de arroz + almendra + fécula', amount: '280 g' },
          { name: 'Cacao alcalino puro', amount: '75 g' },
          { name: 'Bebida vegetal de avena o almendra', amount: '300 ml' },
          { name: 'Chocolate oscuro 70% vegano', amount: '250 g' },
          { name: 'Moras y arándanos frescos', amount: '250 g' },
        ],
        recommendedSupplySlugs: [
          'chocolate-belga-cobertura-70',
          'moldes-altos-bizcocho-set-3',
        ],
        lessonsData: [
          {
            orderIndex: 1,
            title: 'Mezcla de Harinas Sin Gluten y Bizcocho de Cacao',
            summary:
              'Proporción exacta para lograr elasticidad y miga húmeda sin textura arenosa.',
            content:
              'Combina harina de arroz, harina de almendra y fécula de tapioca junto con cacao tamizado y bicarbonato. Activa la bebida vegetal con vinagre de manzana para crear un buttermilk vegano que da máxima esponjosidad.',
            durationMinutes: 45,
            bakingTimerMinutes: 30,
            videoPreviewLabel: 'Clase 01 · Bizcocho botánico (45 min)',
            checklist: [
              'Activar buttermilk vegetal con vinagre de manzana',
              'Tamizar mezcla de harinas sin gluten y cacao',
              'Hornear 30 minutos a 175 °C',
            ],
            chefTip:
              'Deja reposar la masa 10 minutos antes de hornear para que la harina de arroz se hidrate por completo.',
          },
          {
            orderIndex: 2,
            title: 'Ganache de Cacao con Leche de Coco y Drip',
            summary:
              'Brillo espejo vegetal y caída controlada sobre torta fría.',
            content:
              'Calienta crema de coco (parte sólida de la lata refrigerada) hasta primer hervor y vierte sobre chocolate 70% picado. Deja reposar 3 minutos y emulsiona desde el centro hacia afuera para un brillo sedoso.',
            durationMinutes: 40,
            bakingTimerMinutes: 10,
            videoPreviewLabel: 'Clase 02 · Ganache vegetal y drip (40 min)',
            checklist: [
              'Refrigerar lata de leche de coco toda la noche',
              'Emulsionar con chocolate 70% sin incorporar aire',
              'Aplicar drip con mamadera sobre torta bien fría',
            ],
            chefTip:
              'Una pizca de sal marina en escamas potencia las notas tostadas del cacao vegano.',
          },
        ],
      },

      // ==================== PASTELES FINALIZADOS ====================
      {
        slug: 'pastel-red-velvet-frambuesa',
        title: 'Pastel Red Velvet & Frambuesas Frescas',
        subtitle:
          '3 capas de bizcocho terciopelo rojo con cacao, frosting de queso crema batido y pétalos de rosa.',
        description:
          'Nuestro pastel insignia recién horneado bajo pedido. Equilibra la suavidad del cacao y el buttermilk con un frosting ligeramente ácido de queso crema artesanal, coronado con frambuesas frescas del día.',
        type: ProductType.CAKE,
        category: 'Pasteles Clásicos',
        price: 52.0,
        originalPrice: 58.0,
        imageUrl: '/assets/images/cake-redvelvet.jpg',
        rating: 4.97,
        reviewsCount: 2,
        stock: 12,
        featured: true,
        servings: 14,
        tags: ['red velvet', 'frambuesas', 'queso crema', 'cumpleaños', 'listo'],
        dietaryTags: ['Apto vegetariano'],
        ingredients: [
          { name: 'Bizcocho Red Velvet con cacao natural', amount: '3 capas' },
          { name: 'Frosting de queso crema artesanal', amount: 'Cobertura y relleno' },
          { name: 'Frambuesas frescas y pétalos comestibles', amount: 'Decoración' },
        ],
      },
      {
        slug: 'pastel-limon-merengue-pistacho',
        title: 'Pastel Limón Siciliano, Pistacho y Merengue Flameado',
        subtitle:
          'Bizcocho tierno de pistacho verde, lemon curd cremoso y picos dorados de merengue suizo.',
        description:
          'Fresco, aromático y sofisticado. Elaborado con pistachos tostados molidos en nuestro obrador, crema cítrica de limón recién exprimido y merengue suizo flameado al soplete justo antes de entregar.',
        type: ProductType.CAKE,
        category: 'Pasteles de Autor',
        price: 56.0,
        originalPrice: null,
        imageUrl: '/assets/images/cake-lemon.jpg',
        rating: 4.94,
        reviewsCount: 1,
        stock: 9,
        featured: true,
        servings: 12,
        tags: ['limon', 'pistacho', 'merengue', 'citrico', 'listo'],
        dietaryTags: ['Apto vegetariano'],
        ingredients: [
          { name: 'Bizcocho de pistacho tostado', amount: '3 capas' },
          { name: 'Lemon curd artesanal', amount: 'Doble relleno' },
          { name: 'Merengue suizo caramelizado', amount: 'Corona' },
        ],
      },
      {
        slug: 'pastel-cacao-moras-vegano',
        title: 'Pastel Botánico de Cacao 70% y Frutos del Bosque',
        subtitle:
          '100% vegano y libre de gluten, con drip de chocolate belga y moras frescas de temporada.',
        description:
          'Intenso, húmedo y sorprendentemente ligero. Preparado sin lácteos, sin huevo y con harinas libres de gluten, bañado en ganache brillante de chocolate 70% y coronado con moras, arándanos y menta fresca.',
        type: ProductType.CAKE,
        category: 'Pasteles Saludables',
        price: 54.0,
        originalPrice: null,
        imageUrl: '/assets/images/cake-vegan-berry.jpg',
        rating: 4.91,
        reviewsCount: 1,
        stock: 10,
        featured: true,
        servings: 12,
        tags: ['vegano', 'sin gluten', 'chocolate', 'moras', 'listo'],
        dietaryTags: ['Vegano', 'Sin gluten', 'Sin lácteos'],
        ingredients: [
          { name: 'Bizcocho húmedo de cacao y almendra', amount: '3 capas' },
          { name: 'Ganache de chocolate 70% y coco', amount: 'Relleno y drip' },
          { name: 'Moras, arándanos y frambuesas frescas', amount: 'Toppings' },
        ],
      },
      {
        slug: 'pastel-entremet-avellana-oro',
        title: 'Entremet Noir Avellana & Glaseado Espejo',
        subtitle:
          'Edición de vitrina: mousse de chocolate 70%, crocante de avellana y detalle en hoja de oro.',
        description:
          'Una pieza de alta pastelería lista para celebraciones especiales. Combina mousse aireada de chocolate negro, núcleo cremoso de avellana tostada y un baño espejo impecable.',
        type: ProductType.CAKE,
        category: 'Pasteles de Autor',
        price: 64.0,
        originalPrice: 72.0,
        imageUrl: '/assets/images/course-chocolate.jpg',
        rating: 4.99,
        reviewsCount: 1,
        stock: 6,
        featured: false,
        servings: 10,
        tags: ['chocolate', 'entremet', 'avellana', 'gourmet', 'listo'],
        dietaryTags: ['Sin gluten'],
        ingredients: [
          { name: 'Mousse de chocolate belga 70%', amount: 'Cuerpo principal' },
          { name: 'Dacquoise y praliné de avellanas', amount: 'Base crocante' },
          { name: 'Glaseado espejo de cacao y oro', amount: 'Acabado' },
        ],
      },
    ];

    const savedProducts = new Map<string, Product>();

    for (const item of productsData) {
      const { lessonsData, ...productFields } = item;
      const product = await this.productRepo.save(
        this.productRepo.create(productFields),
      );
      savedProducts.set(product.slug, product);

      if (lessonsData?.length) {
        for (const lessonItem of lessonsData) {
          await this.lessonRepo.save(
            this.lessonRepo.create({
              ...lessonItem,
              productId: product.id,
            }),
          );
        }
      }
    }

    // Seed sample reviews so products show authentic feedback immediately
    const buttercreamCourse = savedProducts.get(
      'curso-buttercream-floral-bordes-perfectos',
    );
    const redVelvetCake = savedProducts.get('pastel-red-velvet-frambuesa');
    const kitPro = savedProducts.get('kit-decoracion-buttercream-pro');

    if (buttercreamCourse) {
      await this.reviewRepo.save([
        this.reviewRepo.create({
          productId: buttercreamCourse.id,
          userId: student.id,
          rating: 5,
          comment:
            'El paso a paso del buttercream suizo con el temporizador integrado me salvó. ¡Logré bordes lisos en mi primer intento!',
        }),
        this.reviewRepo.create({
          productId: buttercreamCourse.id,
          userId: admin.id,
          rating: 5,
          comment:
            'Recuerden dejar enfriar bien el bizcocho antes de aplicar la capa recogemigas. ¡Cualquier duda la respondemos en clase!',
        }),
      ]);

      // Pre-enroll demo user Sofía in the buttercream course with lesson 1 completed
      await this.enrollmentRepo.save(
        this.enrollmentRepo.create({
          userId: student.id,
          productId: buttercreamCourse.id,
        }),
      );

      const firstLesson = await this.lessonRepo.findOne({
        where: { productId: buttercreamCourse.id, orderIndex: 1 },
      });
      if (firstLesson) {
        await this.progressRepo.save(
          this.progressRepo.create({
            userId: student.id,
            lessonId: firstLesson.id,
            completed: true,
            checkedSteps: [0, 1, 2, 3, 4],
            notes:
              'En mi horno tardó 27 minutos exactos. La miga quedó súper suave.',
          }),
        );
      }
    }

    if (redVelvetCake) {
      await this.reviewRepo.save(
        this.reviewRepo.create({
          productId: redVelvetCake.id,
          userId: student.id,
          rating: 5,
          comment:
            'Lo pedí para el cumpleaños de mi mamá y llegó impecable. El equilibrio del queso crema con frambuesas es espectacular.',
        }),
      );
    }

    if (kitPro) {
      await this.reviewRepo.save(
        this.reviewRepo.create({
          productId: kitPro.id,
          userId: student.id,
          rating: 5,
          comment:
            'La base giratoria gira súper suave y las boquillas son de acero grueso. Lo compré junto al curso de buttercream.',
        }),
      );
    }

    this.logger.log(
      `Seed completado: ${savedProducts.size} productos/cursos, lecciones y cuentas demo listas.`,
    );
  }
}

