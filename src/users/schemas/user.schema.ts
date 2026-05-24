import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class PushKeys {
  @Prop({ required: true })
  p256dh: string;

  @Prop({ required: true })
  auth: string;
}

export const PushKeysSchema = SchemaFactory.createForClass(PushKeys);

@Schema({ _id: false })
export class PushSubscription {
  @Prop({ required: true })
  endpoint: string;

  @Prop({ type: PushKeysSchema, required: true })
  keys: PushKeys;
}

export const PushSubscriptionSchema = SchemaFactory.createForClass(PushSubscription);

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, index: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ default: 'UTC' })
  timezone: string;

  @Prop({ default: null })
  refreshTokenHash: string;

  @Prop({ default: null })
  fcmToken: string;

  @Prop({ type: [PushSubscriptionSchema], default: [] })
  pushSubscriptions: PushSubscription[];

  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = User & Document;
export const UserSchema = SchemaFactory.createForClass(User);
