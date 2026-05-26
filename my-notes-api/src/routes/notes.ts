import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'
import { NoteModel } from '../models/Note'
import { protectRoute, JwtVariables } from '../middlewares/authMiddleware'

const notesRoute = new OpenAPIHono<{ Variables: JwtVariables }>()

// Apply our protection middleware to ALL routes in this file
notesRoute.use('*', protectRoute)

// --- SCHEMAS ---
const noteInputSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1)
})

const noteResponseSchema = z.object({
  _id: z.string(),
  userId: z.string(),
  title: z.string(),
  content: z.string(),
  createdAt: z.string()
})

const messageResponse = z.object({ message: z.string() })

// --- ROUTE DEFINITIONS ---

const getNotesRoute = createRoute({
  method: 'get',
  path: '/',
  summary: 'Get all notes for the logged-in user',
  responses: {
    200: { 
      description: 'List of user notes', 
      content: { 'application/json': { schema: z.array(noteResponseSchema) } } 
    }
  }
})

const createNoteRoute = createRoute({
  method: 'post',
  path: '/',
  summary: 'Create a new note',
  request: {
    body: { content: { 'application/json': { schema: noteInputSchema } } }
  },
  responses: {
    201: { 
      description: 'Note saved successfully', 
      content: { 'application/json': { schema: z.object({ message: z.string(), note: noteResponseSchema }) } } 
    }
  }
})

const deleteNoteRoute = createRoute({
  method: 'delete',
  path: '/{id}', // OpenAPI requires parameters to be in curly braces {id} instead of :id
  summary: 'Delete a note by ID',
  request: {
    params: z.object({ id: z.string() })
  },
  responses: {
    200: { description: 'Note deleted', content: { 'application/json': { schema: messageResponse } } },
    400: { description: 'Invalid ID format', content: { 'application/json': { schema: messageResponse } } },
    404: { description: 'Not found or unauthorized', content: { 'application/json': { schema: messageResponse } } }
  }
})

// --- ROUTE LOGIC ---

notesRoute.openapi(getNotesRoute, async (c) => {
  const payload = c.get('jwtPayload') 
  const userNotes = await NoteModel.find({ userId: payload.id }) 
  
  // We map over the mongoose documents to ensure they match our strict Zod schema perfectly
  const formattedNotes = userNotes.map(n => ({
    _id: n._id.toString(),
    userId: n.userId.toString(),
    title: n.title,
    content: n.content,
    createdAt: n.createdAt.toISOString()
  }))
  
  return c.json(formattedNotes, 200)
})

notesRoute.openapi(createNoteRoute, async (c) => {
  const body = c.req.valid('json')
  const payload = c.get('jwtPayload')
  
  const newNote = await NoteModel.create({
    userId: payload.id,
    title: body.title,
    content: body.content
  })
  
  const formattedNote = {
    _id: newNote._id.toString(),
    userId: newNote.userId.toString(),
    title: newNote.title,
    content: newNote.content,
    createdAt: newNote.createdAt.toISOString()
  }
  
  return c.json({ message: "Note saved!", note: formattedNote }, 201)
})

notesRoute.openapi(deleteNoteRoute, async (c) => {
  try {
    const payload = c.get('jwtPayload')
    const { id } = c.req.valid('param')
    
    const deletedNote = await NoteModel.findOneAndDelete({ 
      _id: id, 
      userId: payload.id 
    })
    
    if (!deletedNote) return c.json({ message: "Not found or unauthorized" }, 404)
    return c.json({ message: "Note deleted!" }, 200)
  } catch {
    return c.json({ message: "Invalid ID format" }, 400)
  }
})

export default notesRoute