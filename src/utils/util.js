export const encodeEmail = email => {
  let emailCoded = email.replace(/(_|\.)/g, (match, group1) =>
    group1 === '_' ? '__' : '_',
  );
  return emailCoded;
};

export function contarReacciones(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return [];

  const conteo = {};

  arr.forEach(item => {
    const emoji = item.reaction;
    if (!conteo[emoji]) {
      // Guarda el primer id encontrado para ese emoji
      conteo[emoji] = {
        count: 1,
        id: item.id,
      };
    } else {
      conteo[emoji].count += 1;
    }
  });

  return Object.entries(conteo)
    .map(([emoji, data]) => ({
      emoji,
      count: data.count,
      id: data.id,
    }))
    .sort((a, b) => b.count - a.count);
}

export function updateReactions(
  {messageReaction, type, previouslyReaction},
  reacciones,
) {
  if (!messageReaction || !messageReaction.reaction || !type) return reacciones;

  const newReactions = [...reacciones];
  const newEmoji = messageReaction.reaction;

  if (type === 'created') {
    console.log('**** CASE: created');
    const existing = newReactions.find(r => r.emoji === newEmoji);
    if (existing) {
      existing.count += 1;
    } else {
      newReactions.push({emoji: newEmoji, count: 1, id: messageReaction.id});
    }
  } else if (type === 'updated') {
    console.log('**** CASE: updated');
    console.log('**** PREV:', previouslyReaction);
    const prevEmoji = previouslyReaction;
    const currentEmoji = newEmoji;

    // Decrementar la reacción anterior
    if (prevEmoji) {
      const prevIndex = newReactions.findIndex(r => r.emoji === prevEmoji);
      if (prevIndex !== -1) {
        newReactions[prevIndex].count -= 1;
        if (newReactions[prevIndex].count <= 0) {
          newReactions.splice(prevIndex, 1);
        }
      }
    }

    // Incrementar o crear la nueva reacción
    const newIndex = newReactions.findIndex(r => r.emoji === currentEmoji);
    if (newIndex !== -1) {
      newReactions[newIndex].count += 1;
    } else {
      newReactions.push({
        emoji: currentEmoji,
        count: 1,
        id: messageReaction.id,
      });
    }
  }

  return newReactions.sort((a, b) => b.count - a.count);
}

export function removeReactionById(
  {messageReactionId, previouslyReaction},
  messages,
) {
  return messages.map(message => {
    // Copia del mensaje original
    const updatedMessage = {...message};

    // Si hay reacciones, filtramos las que no coincidan con el ID
    if (Array.isArray(updatedMessage.reactions)) {
      updatedMessage.reactions = updatedMessage.reactions.filter(
        reaction => reaction.id !== messageReactionId,
      );
    }

    // Si existe your_reaction y coincide el ID, lo eliminamos
    if (
      updatedMessage.your_reaction &&
      updatedMessage.your_reaction.id === messageReactionId
    ) {
      delete updatedMessage.your_reaction;
    }

    return updatedMessage;
  });
}
