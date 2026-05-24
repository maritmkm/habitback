import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Habit extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true, enum: ['daily', 'weekly', 'custom'], default: 'daily' })
  frequency: string;

  @Prop({ default: 0 })
  streak: number;

  @Prop({ type: [Date], default: [] })
  completedDates: Date[];

  createdAt: Date;
  updatedAt: Date;
}

export type HabitDocument = Habit & Document;
export const HabitSchema = SchemaFactory.createForClass(Habit);
