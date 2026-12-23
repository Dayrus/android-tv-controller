export async function collect(config, context) {
  if (!context.android) throw Object.assign(new Error(),{code:"ANDROID_CAPABILITY_REQUIRED"});
  return (await Promise.all((context.moduleDevices ?? [1,2,3,4].map(i=>`player${i}`).filter(device=>config[device+"-ip"]?.trim())).map(async device=>{
    const values=await context.android({device,operation:"collect"});
    return Object.entries(values).map(([state,value])=>({device,state,value}));
  }))).flat();
}
export async function execute(config,command,context) {
  if(!context.android || !config[command.device+"-ip"]?.trim())throw Object.assign(new Error(),{code:"ANDROID_IP_INVALID"});
  await context.android({...command,operation:"action"});
  return {sent:true};
}
