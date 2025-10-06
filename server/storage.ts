import { 
  users, 
  dailyPlans, 
  habitCompletions, 
  chatMessages,
  type User, 
  type InsertUser,
  type DailyPlan,
  type InsertDailyPlan,
  type HabitCompletion,
  type InsertHabitCompletion,
  type ChatMessage,
  type InsertChatMessage
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;

  // Daily plan operations
  getDailyPlan(userId: number, date: string): Promise<DailyPlan | undefined>;
  createDailyPlan(plan: InsertDailyPlan): Promise<DailyPlan>;
  updateDailyPlan(id: number, updates: Partial<DailyPlan>): Promise<DailyPlan | undefined>;
  getUserPlans(userId: number, limit?: number): Promise<DailyPlan[]>;

  // Habit completion operations
  getHabitCompletions(userId: number, date: string): Promise<HabitCompletion[]>;
  createHabitCompletion(completion: InsertHabitCompletion): Promise<HabitCompletion>;
  updateHabitCompletion(id: number, completed: boolean): Promise<HabitCompletion | undefined>;

  // Chat operations
  getChatMessages(userId: number, limit?: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private dailyPlans: Map<number, DailyPlan> = new Map();
  private habitCompletions: Map<number, HabitCompletion> = new Map();
  private chatMessages: Map<number, ChatMessage> = new Map();
  private currentId = 1;
  private planId = 1;
  private completionId = 1;
  private messageId = 1;

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getDailyPlan(userId: number, date: string): Promise<DailyPlan | undefined> {
    return Array.from(this.dailyPlans.values()).find(
      plan => plan.userId === userId && plan.date === date
    );
  }

  async createDailyPlan(insertPlan: InsertDailyPlan): Promise<DailyPlan> {
    const id = this.planId++;
    const plan: DailyPlan = {
      ...insertPlan,
      id,
      createdAt: new Date(),
    };
    this.dailyPlans.set(id, plan);
    return plan;
  }

  async updateDailyPlan(id: number, updates: Partial<DailyPlan>): Promise<DailyPlan | undefined> {
    const plan = this.dailyPlans.get(id);
    if (!plan) return undefined;
    
    const updatedPlan = { ...plan, ...updates };
    this.dailyPlans.set(id, updatedPlan);
    return updatedPlan;
  }

  async getUserPlans(userId: number, limit = 30): Promise<DailyPlan[]> {
    return Array.from(this.dailyPlans.values())
      .filter(plan => plan.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(0, limit);
  }

  async getHabitCompletions(userId: number, date: string): Promise<HabitCompletion[]> {
    const plan = await this.getDailyPlan(userId, date);
    if (!plan) return [];
    
    return Array.from(this.habitCompletions.values()).filter(
      completion => completion.userId === userId && completion.planId === plan.id
    );
  }

  async createHabitCompletion(insertCompletion: InsertHabitCompletion): Promise<HabitCompletion> {
    const id = this.completionId++;
    const completion: HabitCompletion = {
      ...insertCompletion,
      id,
      createdAt: new Date(),
    };
    this.habitCompletions.set(id, completion);
    return completion;
  }

  async updateHabitCompletion(id: number, completed: boolean): Promise<HabitCompletion | undefined> {
    const completion = this.habitCompletions.get(id);
    if (!completion) return undefined;
    
    const updatedCompletion = { 
      ...completion, 
      completed,
      completedAt: completed ? new Date() : null
    };
    this.habitCompletions.set(id, updatedCompletion);
    return updatedCompletion;
  }

  async getChatMessages(userId: number, limit = 50): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(message => message.userId === userId)
      .sort((a, b) => a.timestamp!.getTime() - b.timestamp!.getTime())
      .slice(-limit);
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = this.messageId++;
    const message: ChatMessage = {
      ...insertMessage,
      id,
      timestamp: new Date(),
    };
    this.chatMessages.set(id, message);
    return message;
  }
}

export const storage = new MemStorage();
