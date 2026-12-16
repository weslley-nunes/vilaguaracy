const admin = require('firebase-admin');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(process.cwd(), '.env.local') });

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert({
            projectId: "vila-guaracy",
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
    });
}

const auth = admin.auth();
const db = admin.firestore();

const CLASS_ID_8201 = 'Br55W3eeZesVtsXkULWG';
const CLASS_NAME_8201 = 'Turma 82.01';
const ADMIN_OWNER_ID = 'z6Ua8dAArHaP3dktlDJJiM3Amdd2';

// Professores da Turma 82.01 conforme cadastro e plano da bimestral
const TEACHERS_8201 = {
    linguaPortuguesa: {
        userId: 'QuWkbMK3JjMYBsfK234KfqpIXhY2',
        name: 'NOEMI RAFAEL RODRIGUES DE SOUSA',
        subject: 'Língua Portuguesa',
        quota: 10,
        current: 0
    },
    libras: {
        userId: 'z19JltduHNd7ftudNlEo61eWov02',
        name: 'JULIMARA CARDOSO DA SILVA LOBO',
        subject: 'Libras',
        quota: 10,
        current: 0
    },
    geografia: {
        userId: 'XGAPGkKMsHgDhllbA9YPWhoixT83',
        name: 'PEDRO LUCAS FERREIRA DE CARVALHO',
        subject: 'Geografia',
        quota: 10,
        current: 0
    },
    ciencias: {
        userId: 'jbUndrepCmMf3il6gNiBlthDxMA2',
        name: 'ALEXANDRE SILVA SANTOS',
        subject: 'Ciências',
        quota: 10,
        current: 0
    },
    matematica: {
        userId: 'f01buqnyVmNjNQR0CTEmlTL4NP22',
        name: 'WESLLEY NUNES DA SILVA',
        subject: 'Matemática',
        quota: 10,
        current: 0
    }
};

async function ensureVivianaCoordinator() {
    const email = 'viviana@vilaguaracy.com.br';
    const password = process.env.VIVIANA_INITIAL_PASSWORD || 'Vila@123';
    const name = 'VIVIANA';

    let userRecord;
    try {
        userRecord = await auth.getUserByEmail(email);
        console.log(`Usuário Auth para Viviana já existe: ${userRecord.uid}`);
    } catch (err) {
        if (err.code === 'auth/user-not-found') {
            userRecord = await auth.createUser({
                email,
                password,
                displayName: name
            });
            console.log(`Usuário Auth criado para Viviana: ${userRecord.uid}`);
        } else {
            throw err;
        }
    }

    await db.collection('users').doc(userRecord.uid).set({
        name,
        email,
        role: 'coordenador',
        status: 'ativo',
        classes: [CLASS_ID_8201],
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        createdAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    console.log(`Perfil de coordenadora configurado para Viviana (${email}, UID: ${userRecord.uid})`);
    return userRecord.uid;
}

async function createRecoveryExams() {
    const examsToCreate = [
        {
            title: 'Turma 82.01 - Recuperação (Kauã) - 1º Dia: Língua Portuguesa, Libras e Geografia',
            bimester: 'Recuperação',
            collaborators: [
                TEACHERS_8201.linguaPortuguesa,
                TEACHERS_8201.libras,
                TEACHERS_8201.geografia
            ],
            instructions: 'Avaliação de Recuperação — 1º Dia (Língua Portuguesa, Libras e Geografia)\nAluno: Kauã — Turma 82.01\nLeia atentamente cada questão antes de responder.\nUtilize caneta esferográfica azul ou preta para preencher o gabarito.'
        },
        {
            title: 'Turma 82.01 - Recuperação (Kauã) - 2º Dia: Ciências e Matemática',
            bimester: 'Recuperação',
            collaborators: [
                TEACHERS_8201.ciencias,
                TEACHERS_8201.matematica
            ],
            instructions: 'Avaliação de Recuperação — 2º Dia (Ciências e Matemática)\nAluno: Kauã — Turma 82.01\nLeia atentamente cada questão antes de responder.\nUtilize caneta esferográfica azul ou preta para preencher o gabarito.'
        }
    ];

    const created = [];

    for (const spec of examsToCreate) {
        const existing = await db.collection('exams').where('title', '==', spec.title).get();
        if (!existing.empty) {
            console.log(`Avaliação já existe, pulando: "${spec.title}" (${existing.docs[0].id})`);
            created.push({ id: existing.docs[0].id, title: spec.title, skipped: true });
            continue;
        }

        const examData = {
            title: spec.title,
            bimester: spec.bimester,
            teacherId: ADMIN_OWNER_ID,
            teacherName: 'Coordenação',
            classId: CLASS_ID_8201,
            className: CLASS_NAME_8201,
            studentName: 'Kauã',
            totalScore: 10.0,
            scoringMode: 'auto',
            status: 'published',
            questions: [],
            answerKey: {},
            collaborators: spec.collaborators,
            collaboratorIds: spec.collaborators.map(c => c.userId),
            headerConfig: {
                schoolName: 'ESCOLA ESTADUAL VILA GUARACY',
                bimester: 'Recuperação - Aluno: Kauã',
                className: CLASS_NAME_8201,
                teacherName: '',
                showDate: true,
                logoUrl: 'https://vilaguaracy.com.br/logo.png',
                customHeaderImageUrl: '',
                useCustomHeader: false,
                subject: 'Geral',
                instructions: spec.instructions
            },
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            studentCount: 1
        };

        const docRef = await db.collection('exams').add(examData);
        const shortId = docRef.id.slice(-6).toUpperCase();
        await docRef.update({
            id: docRef.id,
            shortId
        });

        console.log(`Criada: "${spec.title}" | ID: ${docRef.id} | shortId: ${shortId}`);
        created.push({ id: docRef.id, shortId, title: spec.title, skipped: false });
    }

    return created;
}

async function main() {
    const vivianaUid = await ensureVivianaCoordinator();
    const exams = await createRecoveryExams();
    console.log('\n=== RESUMO ===');
    console.log('Viviana UID:', vivianaUid);
    console.log('Avaliações:', JSON.stringify(exams, null, 2));
}

main()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error('Erro ao executar script:', err);
        process.exit(1);
    });
